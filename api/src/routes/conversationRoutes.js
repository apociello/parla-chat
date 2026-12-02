import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.js';
import { requireMember } from '../middlewares/conversations.js';
import { openConversation, listConversations } from '../controllers/conversationController.js';
import { listMessages, sendMessage } from '../controllers/messageController.js';

const router = Router();

// Every conversation route needs a logged in user
router.use(requireAuth);

router.get('/', listConversations);
router.post('/', openConversation);

// Only the members of the conversation can read or send its messages
router.get('/:id/messages', requireMember, listMessages);
router.post('/:id/messages', requireMember, sendMessage);

export default router;
