import { Hocuspocus } from '@hocuspocus/server';
import { WebSocketServer } from 'ws';
import * as Y from 'yjs';
import { verifyToken } from '../modules/auth/token.js';
import { accessible } from '../modules/documents/document.access.js';
import { Doc } from '../modules/documents/document.model.js';

// Live editing: Yjs merges concurrent edits (CRDT), so users never overwrite each other.
export const createCollab = ({ jwtSecret }) =>
  new Hocuspocus({
    quiet: true,
    debounce: 1000,
    maxDebounce: 5000,
    async onAuthenticate({ token, documentName }) {
      const { sub } = verifyToken(token, jwtSecret);
      if (!(await Doc.exists(accessible(documentName, sub)))) throw new Error('No access');
      return { userId: sub };
    },
    async onLoadDocument({ documentName, document }) {
      const doc = await Doc.findById(documentName, 'state');
      if (doc?.state) Y.applyUpdate(document, doc.state);
    },
    async onStoreDocument({ documentName, document }) {
      await Doc.updateOne({ _id: documentName }, { state: Buffer.from(Y.encodeStateAsUpdate(document)) });
    },
  });

// Cuts one user's live sessions on a document; everyone else stays connected.
export function disconnectUser(collab, documentId, userId) {
  collab.documents.get(documentId)?.connections.forEach((_, connection) => {
    if (connection.context.userId === userId) connection.close({ code: 4403, reason: 'revoked' });
  });
}

// Serves the sync protocol on /collab of an existing HTTP server.
export function attachCollab(http, collab) {
  const wss = new WebSocketServer({ noServer: true, maxPayload: 5 * 1024 * 1024 });
  http.on('upgrade', (req, socket, head) => {
    if (req.url.split('?')[0] !== '/collab') return socket.destroy();
    wss.handleUpgrade(req, socket, head, (ws) => {
      const request = new Request(`http://localhost${req.url}`, { headers: req.headers });
      const connection = collab.handleConnection(ws, request);
      ws.on('message', (data) => connection.handleMessage(new Uint8Array(data)));
      ws.on('pong', () => connection.touch());
      ws.on('close', (code, reason) => connection.handleClose({ code, reason: reason.toString() }));
      ws.on('error', (error) => console.error('WebSocket error:', error.message));
    });
  });
  return wss;
}
