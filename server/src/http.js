import jwt from 'jsonwebtoken';
import { User } from './models.js';

export const fail = (status, message) => Object.assign(new Error(message), { status });

export async function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  let id;
  try { ({ id } = jwt.verify(token, process.env.JWT_SECRET)); }
  catch { throw fail(401, 'Please log in again'); }
  req.user = await User.findById(id);
  if (!req.user) throw fail(401, 'Please log in again');
  next();
}

export function errorHandler(err, req, res, next) {
  if (err.name === 'ValidationError') return res.status(400).json({ message: Object.values(err.errors)[0].message });
  if (err.name === 'CastError') return res.status(400).json({ message: `Invalid ${err.path}` });
  if (err.code === 11000) return res.status(409).json({ message: 'That email is already registered' });
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? 'Something went wrong' : err.message });
}
