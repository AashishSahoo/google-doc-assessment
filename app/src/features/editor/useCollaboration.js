import { useEffect, useState } from 'react';
import { HocuspocusProvider } from '@hocuspocus/provider';
import * as Y from 'yjs';
import { session } from '../../lib/session.js';

// Owns the live connection for one document.
export function useCollaboration(id) {
  const [live, setLive] = useState(null);
  const [status, setStatus] = useState({ synced: false, online: true, pending: false });
  const [denied, setDenied] = useState('');

  useEffect(() => {
    const ydoc = new Y.Doc();
    const set = (patch) => setStatus((s) => ({ ...s, ...patch }));
    const provider = new HocuspocusProvider({
      url: `${location.origin.replace(/^http/, 'ws')}/collab`,
      name: id,
      token: session.get().token,
      document: ydoc,
      onSynced: () => set({ synced: true }),
      onStatus: ({ status }) => set({ online: status === 'connected' }),
      onClose: ({ event }) => event.reason === 'revoked' && setDenied('Your access to this document was removed.'),
      onAuthenticationFailed: () => setDenied('You do not have access to this document.'),
    });
    provider.on('unsyncedChanges', ({ number }) => set({ pending: number > 0 }));
    setLive({ ydoc, provider });
    return () => {
      provider.destroy();
      ydoc.destroy();
    };
  }, [id]);

  const unsaved = status.pending || (status.synced && !status.online);
  useEffect(() => {
    if (!unsaved) return;
    const warn = (e) => e.preventDefault();
    addEventListener('beforeunload', warn);
    return () => removeEventListener('beforeunload', warn);
  }, [unsaved]);

  return { live, status, denied };
}
