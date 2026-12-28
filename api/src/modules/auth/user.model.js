import mongoose from 'mongoose';

export const User = mongoose.model(
  'User',
  new mongoose.Schema({
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
  }),
);

export const findByEmail = async (email) =>
  typeof email === 'string' && email.trim() ? User.findOne({ email: email.trim().toLowerCase() }) : null;
