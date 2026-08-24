import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import app from '../src/app.js';
import { env } from '../src/config/env.js';
import { closeDb, getDb } from '../src/db/client.js';

let createdDocumentId;
const temporaryDocumentIds = [];
let krishnaToken;
let demoToken;

async function login(email) {
  const response = await request(app).post('/api/auth/demo-login').send({ email });
  expect(response.status).toBe(200);
  return response.body.token;
}

afterAll(async () => {
  if (temporaryDocumentIds.length) {
    await getDb().query('DELETE FROM documents WHERE id = ANY($1::uuid[])', [temporaryDocumentIds]);
  }
  await closeDb();
});

describe('document sharing authorization', () => {
  it('authenticates, persists a shared document, and enforces editor access', async () => {
    krishnaToken = await login('krishna@example.com');
    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${krishnaToken}`);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe('krishna@example.com');
    const unknown = await request(app).post('/api/auth/demo-login').send({ email: 'unknown@example.com' });
    expect(unknown.status).toBe(401);

    const create = await request(app).post('/api/documents').set('Authorization', `Bearer ${krishnaToken}`).send({ title: 'Phase 3 integration test' });
    expect(create.status).toBe(201);
    createdDocumentId = create.body.document.id;
    temporaryDocumentIds.push(createdDocumentId);

    const share = await request(app).post(`/api/documents/${createdDocumentId}/shares`).set('Authorization', `Bearer ${krishnaToken}`).send({ email: 'demo@example.com' });
    expect(share.status).toBe(201);
    expect(share.body.share.permission).toBe('editor');

    demoToken = await login('demo@example.com');
    const fetchShared = await request(app).get(`/api/documents/${createdDocumentId}`).set('Authorization', `Bearer ${demoToken}`);
    expect(fetchShared.status).toBe(200);
    expect(fetchShared.body.access).toEqual({ role: 'shared', permission: 'editor' });

    const update = await request(app).patch(`/api/documents/${createdDocumentId}`).set('Authorization', `Bearer ${demoToken}`).send({ title: 'Edited by Demo User' });
    expect(update.status).toBe(200);
    expect(update.body.document.title).toBe('Edited by Demo User');

    const unrelatedToken = jwt.sign({ sub: randomUUID(), email: 'not-a-user@example.com' }, env.jwtSecret, { expiresIn: '1h' });
    const response = await request(app).get(`/api/documents/${createdDocumentId}`).set('Authorization', `Bearer ${unrelatedToken}`);
    expect(response.status).toBe(403);

    const invalidTitle = await request(app).post('/api/documents').set('Authorization', `Bearer ${krishnaToken}`).send({ title: '   ' });
    expect(invalidTitle.status).toBe(400);
    expect(invalidTitle.body.error.code).toBe('INVALID_TITLE');
    const badImport = await request(app).post('/api/documents/import').set('Authorization', `Bearer ${krishnaToken}`).attach('file', Buffer.from('not supported'), 'document.pdf');
    expect(badImport.status).toBe(400);
    expect(badImport.body.error.code).toBe('UNSUPPORTED_FILE_TYPE');

    const textImport = await request(app).post('/api/documents/import').set('Authorization', `Bearer ${krishnaToken}`).attach('file', Buffer.from('First paragraph\n\nSecond paragraph'), 'notes.txt');
    expect(textImport.status).toBe(201);
    expect(textImport.body.document.content.content).toHaveLength(2);
    temporaryDocumentIds.push(textImport.body.document.id);

    const markdownImport = await request(app).post('/api/documents/import').set('Authorization', `Bearer ${krishnaToken}`).attach('file', Buffer.from('# Heading\n\n- First item\n- Second item'), 'notes.md');
    expect(markdownImport.status).toBe(201);
    expect(markdownImport.body.document.content.content.map((node) => node.type)).toEqual(['heading', 'bulletList']);
    temporaryDocumentIds.push(markdownImport.body.document.id);
  }, 30000);
});
