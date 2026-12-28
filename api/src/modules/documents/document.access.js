import mongoose from 'mongoose';
import { HttpError } from '../../middleware/errors.js';
import { Doc } from './document.model.js';

// The one rule for who may open a document: its owner, or someone it is shared with.
export const visibleTo = (userId) => ({ $or: [{ owner: userId }, { sharedWith: userId }] });

export const accessible = (id, userId) =>
  mongoose.isValidObjectId(id) ? { _id: id, ...visibleTo(userId) } : { _id: null };

// Route param loader. 404 (not 403) so strangers learn nothing.
export async function loadDocument(req, res, next, id) {
  req.doc = await Doc.findOne(accessible(id, req.userId), '-state').populate('owner sharedWith', 'email');
  if (!req.doc) throw new HttpError(404, 'Document not found');
  next();
}

export function ownerOnly(req, res, next) {
  if (req.doc.owner.id !== req.userId) throw new HttpError(403, 'Only the owner can manage sharing');
  next();
}
