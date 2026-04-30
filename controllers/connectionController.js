const Connection = require('../models/Connection');
const User = require('../models/User');

const getUserByEmail = async (email) => {
  if (!email) return null;
  return User.findOne({ email: String(email).toLowerCase().trim() });
};

const sendConnectionRequest = async (req, res, next) => {
  try {
    const { senderEmail, receiverId } = req.body;

    if (!senderEmail || !receiverId) {
      return res.status(400).json({
        success: false,
        message: 'Sender email and receiver ID are required',
        data: null,
      });
    }

    const sender = await getUserByEmail(senderEmail);
    if (!sender) {
      return res.status(404).json({
        success: false,
        message: 'Sender not found',
        data: null,
      });
    }

    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: 'Receiver not found',
        data: null,
      });
    }

    if (String(sender._id) === String(receiver._id)) {
      return res.status(400).json({
        success: false,
        message: 'You cannot connect with yourself',
        data: null,
      });
    }

    const existing = await Connection.findOne({
      $or: [
        { sender: sender._id, receiver: receiver._id },
        { sender: receiver._id, receiver: sender._id },
      ],
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Connection already exists between these users',
        data: existing,
      });
    }

    const connection = await Connection.create({
      sender: sender._id,
      receiver: receiver._id,
      status: 'pending',
    });

    const populated = await Connection.findById(connection._id)
      .populate('sender', 'name email age location bio travelStyle rating verified avatar')
      .populate('receiver', 'name email age location bio travelStyle rating verified avatar');

    return res.status(201).json({
      success: true,
      message: 'Connection request sent',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

const acceptConnection = async (req, res, next) => {
  try {
    const connection = await Connection.findById(req.params.id)
      .populate('sender', 'name email age location bio travelStyle rating verified avatar')
      .populate('receiver', 'name email age location bio travelStyle rating verified avatar');

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: 'Connection request not found',
        data: null,
      });
    }

    connection.status = 'accepted';
    await connection.save();

    return res.json({
      success: true,
      message: 'Connection accepted',
      data: connection,
    });
  } catch (error) {
    next(error);
  }
};

const rejectConnection = async (req, res, next) => {
  try {
    const connection = await Connection.findById(req.params.id)
      .populate('sender', 'name email age location bio travelStyle rating verified avatar')
      .populate('receiver', 'name email age location bio travelStyle rating verified avatar');

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: 'Connection request not found',
        data: null,
      });
    }

    connection.status = 'rejected';
    await connection.save();

    return res.json({
      success: true,
      message: 'Connection rejected',
      data: connection,
    });
  } catch (error) {
    next(error);
  }
};

const getConnectionsByEmail = async (req, res, next) => {
  try {
    const user = await getUserByEmail(req.params.email);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        data: null,
      });
    }

    const connections = await Connection.find({
      status: 'accepted',
      $or: [{ sender: user._id }, { receiver: user._id }],
    })
      .populate('sender', 'name email age location bio interests travelStyle rating verified avatar')
      .populate('receiver', 'name email age location bio interests travelStyle rating verified avatar')
      .sort({ updatedAt: -1 });

    const formatted = connections.map((connection) => {
      const otherUser =
        String(connection.sender._id) === String(user._id)
          ? connection.receiver
          : connection.sender;

      return {
        ...connection.toObject(),
        user: otherUser,
      };
    });

    return res.json({
      success: true,
      message: 'Connections fetched successfully',
      data: formatted,
      count: formatted.length,
    });
  } catch (error) {
    next(error);
  }
};

const getPendingRequests = async (req, res, next) => {
  try {
    const user = await getUserByEmail(req.params.email);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        data: null,
      });
    }

    const pendingRequests = await Connection.find({
      receiver: user._id,
      status: 'pending',
    })
      .populate('sender', 'name age location bio travelStyle rating verified email avatar')
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      message: 'Pending requests fetched successfully',
      data: pendingRequests,
      count: pendingRequests.length,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  sendConnectionRequest,
  acceptConnection,
  rejectConnection,
  getConnectionsByEmail,
  getPendingRequests,
};
