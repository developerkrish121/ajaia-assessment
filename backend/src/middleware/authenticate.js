import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export function authenticate(req, res, next) {
  const [scheme, token] = (req.get('authorization') || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'A Bearer token is required.' } });
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    req.currentUser = { id: payload.sub, email: payload.email };
    return next();
  } catch {
    return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Token is invalid or expired.' } });
  }
}
