import { verifyToken } from '../modules/auth/token.js';
import { HttpError } from './errors.js';

export const requireAuth = (jwtSecret) => (req, res, next) => {
  try {
    req.userId = verifyToken(req.headers.authorization?.replace('Bearer ', ''), jwtSecret).sub;
  } catch {
    throw new HttpError(401, 'Please sign in again');
  }
  next();
};
