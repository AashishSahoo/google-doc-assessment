import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { HttpError } from '../../middleware/errors.js';
import { findByEmail, User } from './user.model.js';
import { signToken } from './token.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function authRoutes({ jwtSecret }) {
  const session = (user) => ({ token: signToken(user.id, jwtSecret), email: user.email });
  const router = Router();

  router.post('/login', async (req, res) => {
    const { email, password } = req.body ?? {};
    const user = await findByEmail(email);
    if (!user || typeof password !== 'string' || !(await bcrypt.compare(password, user.passwordHash)))
      throw new HttpError(401, 'Wrong email or password');
    res.json(session(user));
  });

  router.post('/register', async (req, res) => {
    const { email, password } = req.body ?? {};
    const address = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!EMAIL.test(address) || address.length > 254) throw new HttpError(400, 'Enter a valid email address');
    // bcrypt ignores everything past 72 bytes, so longer passwords are refused.
    if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72)
      throw new HttpError(400, 'Password must be 8 to 72 characters');
    try {
      const user = await User.create({ email: address, passwordHash: await bcrypt.hash(password, 10) });
      res.status(201).json(session(user));
    } catch (error) {
      if (error.code === 11000) throw new HttpError(409, 'An account with this email already exists');
      throw error;
    }
  });

  return router;
}
