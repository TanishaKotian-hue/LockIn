const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getConversations,
  getOrCreatePrivateConversation,
  getGroupConversation,
  getMessages,
  sendMessage,
  markAsRead,
} = require('../controllers/messageController');

// GET /api/messages/conversations
router.get('/conversations', protect, getConversations);

// POST /api/messages/conversations/:userId
router.post('/conversations/:userId', protect, getOrCreatePrivateConversation);

// GET /api/messages/group/:groupId
router.get('/group/:groupId', protect, getGroupConversation);

// GET /api/messages/:conversationId
router.get('/:conversationId', protect, getMessages);

// POST /api/messages/:conversationId
router.post('/:conversationId', protect, sendMessage);

// PUT /api/messages/:conversationId/read
router.put('/:conversationId/read', protect, markAsRead);

module.exports = router;
