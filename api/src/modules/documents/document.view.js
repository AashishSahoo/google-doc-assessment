// The shape of a document as the API returns it. Expects owner and sharedWith populated.
export const toView = (doc, userId) => ({
  id: doc.id,
  title: doc.title,
  updatedAt: doc.updatedAt,
  owner: doc.owner.email,
  isOwner: doc.owner.id === userId,
  sharedWith: doc.sharedWith.map((user) => user.email),
  originalName: doc.originalName,
});
