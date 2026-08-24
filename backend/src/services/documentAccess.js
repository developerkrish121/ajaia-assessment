import { getDb } from '../db/client.js';

export async function findDocumentAccess(documentId, userId) {
  const { rows } = await getDb().query(
    `SELECT d.id, d.title, d.content, d.owner_id, d.created_at, d.updated_at,
            owner.name AS owner_name, owner.email AS owner_email, share.permission
       FROM documents d
       JOIN users owner ON owner.id = d.owner_id
       LEFT JOIN document_shares share ON share.document_id = d.id AND share.user_id = $2
      WHERE d.id = $1`,
    [documentId, userId],
  );
  const document = rows[0];
  if (!document) return null;
  const role = document.owner_id === userId ? 'owner' : document.permission ? 'shared' : null;
  return { document, role, permission: role === 'owner' ? 'owner' : document.permission || null };
}

export async function requireDocumentAccess(req, res, next) {
  try {
    const access = await findDocumentAccess(req.params.id, req.currentUser.id);
    if (!access) return res.status(404).json({ error: { code: 'DOCUMENT_NOT_FOUND', message: 'Document not found.' } });
    if (!access.role) return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'You do not have access to this document.' } });
    req.documentAccess = access;
    return next();
  } catch (error) {
    return next(error);
  }
}

export function requireDocumentOwner(req, res, next) {
  if (req.documentAccess.role !== 'owner') {
    return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Only the document owner can manage sharing.' } });
  }
  return next();
}
