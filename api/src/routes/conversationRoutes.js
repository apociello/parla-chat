import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.js';
import { requireMember } from '../middlewares/conversations.js';
import {
  openConversation,
  listConversations,
  getConversation,
  markAsRead,
} from '../controllers/conversationController.js';
import { listMessages, sendMessage } from '../controllers/messageController.js';

const router = Router();

router.use(requireAuth);

router.get('/', listConversations);
router.post('/', openConversation);

router.get('/:id', requireMember, getConversation);
router.get('/:id/messages', requireMember, listMessages);
router.post('/:id/messages', requireMember, sendMessage);
router.patch('/:id/read', requireMember, markAsRead);

export default router;
