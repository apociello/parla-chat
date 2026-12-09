import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.js';
import { searchUsers } from '../controllers/userController.js';

const router = Router();

router.use(requireAuth);

router.get('/', searchUsers);

export default router;
