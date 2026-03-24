const express = require('express');
const router = express.Router();

const { sendMessage, getMessages } = require('../controllers/messageController');

// POST /api/messages → send message
router.post('/', sendMessage);

// GET /api/messages/user/:userId → get messages for a user
router.get('/user/:userId', getMessages);

module.exports = router;