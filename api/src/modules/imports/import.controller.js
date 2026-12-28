import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { HttpError } from '../../middleware/errors.js';
import { Doc } from '../documents/document.model.js';
import { fileToState } from './parsers.js';

async function storeOriginal(storage, userId, filename, buffer) {
  if (!storage) return undefined;
  const key = `originals/${userId}/${randomUUID()}${path.extname(filename).toLowerCase()}`;
  try {
    await storage.put(key, buffer);
  } catch (error) {
    console.error('R2 upload failed:', error);
    throw new HttpError(502, 'File storage is unavailable, please try again');
  }
  return key;
}

export const importFile = (storage) => async (req, res) => {
  if (!req.file) throw new HttpError(400, 'Choose a file to upload');
  const { originalname, buffer } = req.file;
  const state = await fileToState(originalname, buffer);
  const originalKey = await storeOriginal(storage, req.userId, originalname, buffer);
  const doc = await Doc.create({
    title: path.parse(originalname).name.trim().slice(0, 200) || 'Imported document',
    owner: req.userId,
    state,
    originalKey,
    originalName: originalKey && originalname,
  });
  res.status(201).json({ id: doc.id, title: doc.title, storedOriginal: Boolean(originalKey) });
};
