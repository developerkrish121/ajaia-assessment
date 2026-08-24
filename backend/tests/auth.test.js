import jwt from 'jsonwebtoken';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../src/app.js';
import { env } from '../src/config/env.js';

describe('authentication boundaries', () => {
  it('rejects missing and malformed tokens on protected routes', async () => {
    const missing = await request(app).get('/api/documents');
    expect(missing.status).toBe(401);
    expect(missing.body.error.code).toBe('UNAUTHORIZED');

    const malformed = await request(app).get('/api/auth/me').set('Authorization', 'Bearer not-a-token');
    expect(malformed.status).toBe(401);
    expect(malformed.body.error.code).toBe('UNAUTHORIZED');
  });

  it('rejects expired tokens', async () => {
    const token = jwt.sign({ sub: '00000000-0000-4000-8000-000000000001', email: 'krishna@example.com' }, env.jwtSecret, { expiresIn: -1 });
    const response = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHORIZED');
  });
});
