import mongoose from 'mongoose';

const { Schema } = mongoose;

export const Doc = mongoose.model(
  'Doc',
  new Schema(
    {
      title: { type: String, required: true, trim: true, maxlength: 200 },
      owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
      sharedWith: [{ type: Schema.Types.ObjectId, ref: 'User', index: true }],
      // Yjs binary state. shortcut: kept inline, move to R2 if documents approach MongoDB's 16MB limit.
      state: Buffer,
      originalKey: String,
      originalName: String,
    },
    { timestamps: true },
  ),
);
