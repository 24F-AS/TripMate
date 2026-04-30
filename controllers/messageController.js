const Message = require('../models/Message');
const User = require('../models/User');

const resolveUser = async (value) => {
  if (!value) return null;

  const userById = await User.findById(value).select('-password').catch(() => null);
  if (userById) return userById;

  return User.findOne({ email: String(value).toLowerCase().trim() }).select('-password');
};

const sendMessage = async (req, res, next) => {
  try {
    const { sender, receiver, content } = req.body;

    if (!sender || !receiver || !content) {
      return res.status(400).json({
        success: false,
        message: 'Sender, receiver, and content are required',
        data: null,
      });
    }

    const senderUser = await resolveUser(sender);
    const receiverUser = await resolveUser(receiver);

    if (!senderUser || !receiverUser) {
      return res.status(404).json({
        success: false,
        message: 'Sender or receiver not found',
        data: null,
      });
    }

    const message = await Message.create({
      sender: senderUser._id,
      receiver: receiverUser._id,
      content,
    });

    const populatedMessage = await Message.findById(message._id)
      .populate('sender', 'name email avatar')
      .populate('receiver', 'name email avatar');

    const io = req.app.get('io');
    if (io) {
      const roomName = [String(senderUser._id), String(receiverUser._id)].sort().join('_');
      io.to(roomName).emit('receive_message', populatedMessage);
    }

    return res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: populatedMessage,
    });
  } catch (error) {
    next(error);
  }
};

const getConversation = async (req, res, next) => {
  try {
    const { userId1, userId2 } = req.params;

    const messages = await Message.find({
      $or: [
        { sender: userId1, receiver: userId2 },
        { sender: userId2, receiver: userId1 },
      ],
    })
      .populate('sender', 'name email avatar')
      .populate('receiver', 'name email avatar')
      .sort({ createdAt: 1 });

    return res.json({
      success: true,
      message: 'Conversation fetched successfully',
      data: messages,
      count: messages.length,
    });
  } catch (error) {
    next(error);
  }
};

const getMessagesByUserId = async (req, res, next) => {
  try {
    const messages = await Message.find({
      $or: [{ sender: req.params.userId }, { receiver: req.params.userId }],
    })
      .populate('sender', 'name email avatar')
      .populate('receiver', 'name email avatar')
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      message: 'Messages fetched successfully',
      data: messages,
      count: messages.length,
    });
  } catch (error) {
    next(error);
  }
};

const markMessagesAsRead = async (req, res, next) => {
  try {
    const { senderId, receiverId } = req.params;

    const result = await Message.updateMany(
      {
        sender: senderId,
        receiver: receiverId,
        read: false,
      },
      {
        $set: { read: true },
      }
    );

    return res.json({
      success: true,
      message: 'Messages marked as read',
      data: {
        modifiedCount: result.modifiedCount || 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  sendMessage,
  getConversation,
  getMessagesByUserId,
  markMessagesAsRead,
};
