import { Router } from 'express';
import multer from 'multer';
import { createDocument, getDocument, importDocument, listDocuments, updateDocument } from '../controllers/documentController.js';
import { createShare, listShares } from '../controllers/shareController.js';
import { authenticate } from '../middleware/authenticate.js';
import { requireDocumentAccess, requireDocumentOwner } from '../services/documentAccess.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
router.use(authenticate);
router.get('/', listDocuments);
router.post('/', createDocument);
router.post('/import', upload.single('file'), importDocument);
router.get('/:id', requireDocumentAccess, getDocument);
router.patch('/:id', requireDocumentAccess, updateDocument);
router.get('/:id/shares', requireDocumentAccess, requireDocumentOwner, listShares);
router.post('/:id/shares', requireDocumentAccess, requireDocumentOwner, createShare);
export default router;
