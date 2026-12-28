import { Router } from 'express';
import { loadDocument, ownerOnly } from './document.access.js';
import * as documents from './document.controller.js';
import * as sharing from './sharing.controller.js';

export function documentRoutes({ storage, collab }) {
  const router = Router();
  router.param('id', loadDocument);

  router.route('/').get(documents.listDocuments).post(documents.createDocument);
  router.route('/:id').get(documents.getDocument).patch(documents.renameDocument);
  router.get('/:id/original', documents.originalFileUrl(storage));
  router.post('/:id/share', ownerOnly, sharing.shareDocument);
  router.delete('/:id/share/:email', ownerOnly, sharing.unshareDocument(collab));

  return router;
}
