import { HttpError } from '../../middleware/errors.js';
import { findByEmail } from '../auth/user.model.js';
import { disconnectUser } from '../../collab/collab.js';
import { Doc } from './document.model.js';
import { toView } from './document.view.js';

export async function shareDocument(req, res) {
  const user = await findByEmail(req.body?.email);
  if (!user) throw new HttpError(404, 'No user with that email');
  if (user.id === req.userId) throw new HttpError(400, 'You already own this document');
  await Doc.updateOne({ _id: req.doc.id }, { $addToSet: { sharedWith: user._id } });
  res.json(toView(await req.doc.populate('sharedWith', 'email'), req.userId));
}

export const unshareDocument = (collab) => async (req, res) => {
  const user = await findByEmail(req.params.email);
  if (user) {
    await Doc.updateOne({ _id: req.doc.id }, { $pull: { sharedWith: user._id } });
    disconnectUser(collab, req.doc.id, user.id);
  }
  res.json({ ok: true });
};
