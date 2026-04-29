const express = require('express');
const {
  sendMessage,
  getConversation,
  getMessagesByUserId,
  markMessagesAsRead,
} = require('../controllers/messageController');

const router = express.Router();

router.post('/', sendMessage);
router.get('/conversation/:userId1/:userId2', getConversation);
router.put('/read/:senderId/:receiverId', markMessagesAsRead);
router.get('/:userId', getMessagesByUserId);

module.exports = router;
