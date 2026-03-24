const Message = require('../models/Message');
const User = require('../models/User');

/**
 * POST /api/messages
 * Send a message from one user to another.
 */
const sendMessage = async (req, res, next) => {
  try {
    const { senderEmail, receiverId, content } = req.body;

    if (!senderEmail || !receiverId || !content) {
      return res.status(400).json({
        success: false,
        message: 'senderEmail, receiverId, and content are required',
      });
    }

    const sender = await User.findOne({
      email: senderEmail.toLowerCase().trim(),
    });

    if (!sender) {
      return res.status(404).json({
        success: false,
        message: 'Sender not found',
      });
    }

    const receiver = await User.findById(receiverId);

    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: 'Receiver not found',
      });
    }

    // Prevent empty/blank message
    const cleanContent = content.trim();
    if (!cleanContent) {
      return res.status(400).json({
        success: false,
        message: 'Message cannot be empty',
      });
    }

    const message = await Message.create({
      sender: sender._id,
      receiver: receiver._id,
      content: cleanContent,
    });

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: message,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/messages/:userId
 * Retrieve all messages involving a user
 */
const getMessages = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const messages = await Message.find({
      $or: [{ sender: userId }, { receiver: userId }],
    })
      .populate('sender', 'name email')
      .populate('receiver', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  sendMessage,
  getMessages,
};