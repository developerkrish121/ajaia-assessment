import { Router } from 'express';
import { demoLogin, getCurrentUser } from '../controllers/authController.js';
import { authenticate } from '../middleware/authenticate.js';

const router = Router();
router.post('/demo-login', demoLogin);
router.get('/me', authenticate, getCurrentUser);

export default router;
