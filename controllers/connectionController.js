const Connection = require('../models/Connection');
const User = require('../models/User');
const Trip = require('../models/Trip');
const { calculateMatch } = require('../utils/matchCalculator');

/**
 * POST /api/connections/send
 */
const sendRequest = async (req, res, next) => {
  try {
    const { senderEmail, receiverId } = req.body;

    if (!senderEmail || !receiverId) {
      return res.status(400).json({
        success: false,
        message: 'senderEmail and receiverId are required',
      });
    }

    const sender = await User.findOne({
      email: senderEmail.toLowerCase().trim(),
    });

    if (!sender) {
      return res.status(404).json({
        success: false,
        message: 'Sender user not found',
      });
    }

    const receiver = await User.findById(receiverId);

    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: 'Receiver user not found',
      });
    }

    if (sender._id.equals(receiver._id)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot send request to yourself',
      });
    }

    // Check existing connection (both directions)
    const existing = await Connection.findOne({
      $or: [
        { sender: sender._id, receiver: receiver._id },
        { sender: receiver._id, receiver: sender._id },
      ],
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Connection already exists (${existing.status})`,
        data: existing,
      });
    }

    const connection = await Connection.create({
      sender: sender._id,
      receiver: receiver._id,
    });

    res.status(201).json({
      success: true,
      message: 'Connection request sent',
      data: connection,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/connections/accept/:requestId
 */
const acceptRequest = async (req, res, next) => {
  try {
    const connection = await Connection.findById(req.params.requestId);

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: 'Connection request not found',
      });
    }

    if (connection.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot accept request with status "${connection.status}"`,
      });
    }

    connection.status = 'accepted';
    await connection.save();

    res.status(200).json({
      success: true,
      message: 'Connection accepted',
      data: connection,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/connections/reject/:requestId
 */
const rejectRequest = async (req, res, next) => {
  try {
    const connection = await Connection.findById(req.params.requestId);

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: 'Connection request not found',
      });
    }

    if (connection.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot reject request with status "${connection.status}"`,
      });
    }

    connection.status = 'rejected';
    await connection.save();

    res.status(200).json({
      success: true,
      message: 'Connection rejected',
      data: connection,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/connections/:email
 */
const getConnections = async (req, res, next) => {
  try {
    const email = req.params.email.toLowerCase().trim();

    const currentUser = await User.findOne({ email });

    if (!currentUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const connections = await Connection.find({
      $or: [
        { sender: currentUser._id },
        { receiver: currentUser._id },
      ],
      status: 'accepted',
    })
      .populate(
        'sender',
        'name age location bio travelStyle budget interests rating verified email'
      )
      .populate(
        'receiver',
        'name age location bio travelStyle budget interests rating verified email'
      )
      .lean();

    // Get user's upcoming trip
    const myTrip = await Trip.findOne({
      createdBy: email,
      startDate: { $gte: new Date() },
    })
      .sort({ startDate: 1 })
      .lean();

    const matches = await Promise.all(
      connections.map(async (conn) => {
        const otherUser =
          conn.sender._id.toString() === currentUser._id.toString()
            ? conn.receiver
            : conn.sender;

        const otherTrip = await Trip.findOne({
          createdBy: otherUser.email,
          startDate: { $gte: new Date() },
        })
          .sort({ startDate: 1 })
          .lean();

        let matchPercentage = 0;

        if (myTrip && otherTrip) {
          matchPercentage = calculateMatch({
            refTrip: myTrip,
            refUser: currentUser.toObject(),
            candTrip: otherTrip,
            candUser: otherUser,
          });
        }

        return {
          connectionId: conn._id,
          connectedSince: conn.updatedAt,
          matchPercentage,

          user: {
            id: otherUser._id,
            name: otherUser.name,
            email: otherUser.email,
            age: otherUser.age,
            location: otherUser.location,
            bio: otherUser.bio,
            travelStyle: otherUser.travelStyle,
            rating: otherUser.rating,
            verified: otherUser.verified,
          },

          upcomingTrip: otherTrip
            ? {
                destination: otherTrip.destination,
                startDate: otherTrip.startDate,
                endDate: otherTrip.endDate,
                budget: otherTrip.budget,
                interests: otherTrip.interests,
              }
            : null,
        };
      })
    );

    matches.sort((a, b) => b.matchPercentage - a.matchPercentage);

    res.status(200).json({
      success: true,
      count: matches.length,
      data: matches,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  sendRequest,
  acceptRequest,
  rejectRequest,
  getConnections,
};