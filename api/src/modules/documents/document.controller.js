import { HttpError } from '../../middleware/errors.js';
import { Doc } from './document.model.js';
import { visibleTo } from './document.access.js';
import { toView } from './document.view.js';

const cleanTitle = (value) => (typeof value === 'string' ? value.trim() : '');

export async function listDocuments(req, res) {
  const docs = await Doc.find(visibleTo(req.userId), '-state').sort('-updatedAt').populate('owner sharedWith', 'email');
  const all = docs.map((doc) => toView(doc, req.userId));
  res.json({ owned: all.filter((d) => d.isOwner), shared: all.filter((d) => !d.isOwner) });
}

export async function createDocument(req, res) {
  const title = cleanTitle(req.body?.title).slice(0, 200) || 'Untitled document';
  const doc = await Doc.create({ title, owner: req.userId });
  res.status(201).json({ id: doc.id, title: doc.title });
}

export const getDocument = (req, res) => res.json(toView(req.doc, req.userId));

export async function renameDocument(req, res) {
  const title = cleanTitle(req.body?.title);
  if (!title || title.length > 200) throw new HttpError(400, 'Title must be 1 to 200 characters');
  req.doc.title = title;
  await req.doc.save();
  res.json(toView(req.doc, req.userId));
}

export const originalFileUrl = (storage) => async (req, res) => {
  if (!storage || !req.doc.originalKey) throw new HttpError(404, 'No original file stored');
  res.json({ url: await storage.url(req.doc.originalKey, req.doc.originalName) });
};
