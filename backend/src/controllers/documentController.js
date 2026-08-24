import { randomUUID } from 'node:crypto';
import { getDb } from '../db/client.js';
import { EMPTY_DOCUMENT, isEditorDocument, markdownToDocument, textToDocument } from '../services/content.js';

const MAX_TITLE_LENGTH = 200;
function error(res, status, code, message) { return res.status(status).json({ error: { code, message } }); }
function titleValue(value) { return typeof value === 'string' ? value.trim() : ''; }
function validateTitle(res, value) { const title = titleValue(value); if (!title) { error(res, 400, 'INVALID_TITLE', 'A non-empty document title is required.'); return null; } if (title.length > MAX_TITLE_LENGTH) { error(res, 400, 'INVALID_TITLE', `Document titles must be ${MAX_TITLE_LENGTH} characters or fewer.`); return null; } return title; }
function serialize(row) { return { id: row.id, title: row.title, content: row.content, owner: { id: row.owner_id, name: row.owner_name, email: row.owner_email }, createdAt: row.created_at, updatedAt: row.updated_at }; }

export async function listDocuments(req, res, next) {
  try {
    const db = getDb();
    const [ownedResult, sharedResult] = await Promise.all([
      db.query('SELECT id, title, updated_at FROM documents WHERE owner_id = $1 ORDER BY updated_at DESC', [req.currentUser.id]),
      db.query(`SELECT d.id, d.title, d.updated_at, s.permission, u.id AS owner_id, u.name AS owner_name, u.email AS owner_email
                  FROM document_shares s JOIN documents d ON d.id = s.document_id JOIN users u ON u.id = d.owner_id
                 WHERE s.user_id = $1 ORDER BY d.updated_at DESC`, [req.currentUser.id]),
    ]);
    return res.json({
      owned: ownedResult.rows.map((row) => ({ id: row.id, title: row.title, updatedAt: row.updated_at })),
      shared: sharedResult.rows.map((row) => ({ id: row.id, title: row.title, updatedAt: row.updated_at, permission: row.permission, owner: { id: row.owner_id, name: row.owner_name, email: row.owner_email } })),
    });
  } catch (err) { return next(err); }
}

export async function createDocument(req, res, next) {
  try {
    const title = validateTitle(res, req.body?.title); if (!title) return;
    const content = req.body?.content === undefined ? EMPTY_DOCUMENT : req.body.content;
    if (!isEditorDocument(content)) return error(res, 400, 'INVALID_CONTENT', 'Content must be a Tiptap document object.');
    const { rows } = await getDb().query(
      `INSERT INTO documents (id, title, content, owner_id) VALUES ($1, $2, $3, $4)
       RETURNING id, title, content, owner_id, created_at, updated_at`, [randomUUID(), title, content, req.currentUser.id],
    );
    const row = rows[0];
    const { rows: ownerRows } = await getDb().query('SELECT name, email FROM users WHERE id = $1', [row.owner_id]);
    return res.status(201).json({ document: serialize({ ...row, owner_name: ownerRows[0].name, owner_email: ownerRows[0].email }) });
  } catch (err) { return next(err); }
}

export function getDocument(req, res) { const { document, role, permission } = req.documentAccess; return res.json({ document: serialize(document), access: { role, permission } }); }

export async function updateDocument(req, res, next) {
  try {
    const hasTitle = Object.hasOwn(req.body || {}, 'title'); const hasContent = Object.hasOwn(req.body || {}, 'content');
    if (!hasTitle && !hasContent) return error(res, 400, 'INVALID_REQUEST', 'Provide a title, content, or both.');
    const values = []; const updates = [];
    if (hasTitle) { const title = validateTitle(res, req.body.title); if (!title) return; values.push(title); updates.push(`title = $${values.length}`); }
    if (hasContent) { if (!isEditorDocument(req.body.content)) return error(res, 400, 'INVALID_CONTENT', 'Content must be a Tiptap document object.'); values.push(req.body.content); updates.push(`content = $${values.length}`); }
    values.push(req.documentAccess.document.id);
    const { rows } = await getDb().query(`UPDATE documents SET ${updates.join(', ')}, updated_at = NOW() WHERE id = $${values.length} RETURNING id, title, content, owner_id, created_at, updated_at`, values);
    const row = rows[0]; const document = { ...row, owner_name: req.documentAccess.document.owner_name, owner_email: req.documentAccess.document.owner_email };
    return res.json({ document: serialize(document), access: { role: req.documentAccess.role, permission: req.documentAccess.permission } });
  } catch (err) { return next(err); }
}

export async function importDocument(req, res, next) {
  try {
    if (!req.file) return error(res, 400, 'INVALID_REQUEST', 'A .txt or .md file is required.');
    const match = req.file.originalname.match(/\.([^.]+)$/); const extension = match?.[1].toLowerCase();
    if (!['txt', 'md'].includes(extension)) return error(res, 400, 'UNSUPPORTED_FILE_TYPE', 'Only .txt and .md files are supported.');
    const suppliedTitle = req.body?.title; const fallback = req.file.originalname.replace(/\.[^.]+$/, '').trim() || 'Imported document';
    const title = suppliedTitle === undefined || suppliedTitle === '' ? fallback : validateTitle(res, suppliedTitle); if (!title) return;
    const source = req.file.buffer.toString('utf8'); const content = extension === 'md' ? markdownToDocument(source) : textToDocument(source);
    const { rows } = await getDb().query(`INSERT INTO documents (id, title, content, owner_id) VALUES ($1, $2, $3, $4) RETURNING id, title, content, owner_id, created_at, updated_at`, [randomUUID(), title, content, req.currentUser.id]);
    const row = rows[0]; const { rows: ownerRows } = await getDb().query('SELECT name, email FROM users WHERE id = $1', [row.owner_id]);
    return res.status(201).json({ document: serialize({ ...row, owner_name: ownerRows[0].name, owner_email: ownerRows[0].email }) });
  } catch (err) { return next(err); }
}
