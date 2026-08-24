import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { getDb } from '../db/client.js';

const allowedEmails = new Set(['krishna@example.com', 'demo@example.com']);

export async function demoLogin(req, res, next) {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!allowedEmails.has(email)) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Use one of the seeded demo user emails.' } });
    }

    const { rows } = await getDb().query(
      'SELECT id, name, email FROM users WHERE email = $1',
      [email],
    );
    const user = rows[0];
    if (!user) {
      return res.status(503).json({ error: { code: 'SERVICE_UNAVAILABLE', message: 'Demo users have not been seeded yet.' } });
    }

    const token = jwt.sign({ sub: user.id, email: user.email }, env.jwtSecret, { expiresIn: '8h' });
    return res.status(200).json({ token, user });
  } catch (error) {
    return next(error);
  }
}

export async function getCurrentUser(req, res, next) {
  try {
    const { rows } = await getDb().query(
      'SELECT id, name, email FROM users WHERE id = $1',
      [req.currentUser.id],
    );
    const user = rows[0];
    if (!user) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'The authenticated user no longer exists.' } });
    }
    return res.json({ user });
  } catch (error) {
    return next(error);
  }
}
