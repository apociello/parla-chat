import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.js';
import { openConversation, listConversations } from '../controllers/conversationController.js';

const router = Router();

// Every conversation route needs a logged in user
router.use(requireAuth);

router.get('/', listConversations);
router.post('/', openConversation);

export default router;
