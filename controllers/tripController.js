const Trip = require('../models/Trip');
const User = require('../models/User');

/**
 * POST /api/trips
 * Create a new trip for the user identified by createdBy (email).
 */
const createTrip = async (req, res, next) => {
  try {
    const {
      createdBy,
      destination,
      startDate,
      endDate,
      budget,
      interests,
      travelStyle,
    } = req.body;

    // Validate email
    if (!createdBy) {
      return res.status(400).json({
        success: false,
        message: 'createdBy (email) is required',
      });
    }

    const email = createdBy.toLowerCase().trim();

    // Ensure user exists
    const userExists = await User.findOne({ email });
    if (!userExists) {
      return res.status(404).json({
        success: false,
        message: `No user found with email "${email}". Please create a profile first.`,
      });
    }

    // Validate destination
    if (!destination || !destination.city || !destination.country) {
      return res.status(400).json({
        success: false,
        message: 'Destination (city & country) is required',
      });
    }

    const trip = await Trip.create({
      destination,
      startDate,
      endDate,
      budget,
      interests: interests || [],
      travelStyle: travelStyle || 'budget',
      createdBy: email,
    });

    res.status(201).json({
      success: true,
      message: 'Trip created successfully.',
      data: trip,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/trips/:email
 * Get all trips created by a specific user.
 */
const getTripsByEmail = async (req, res, next) => {
  try {
    const email = req.params.email.toLowerCase().trim();

    const trips = await Trip.find({ createdBy: email }).sort({ startDate: 1 });

    res.status(200).json({
      success: true,
      count: trips.length,
      data: trips,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/trip/:id
 * Get a single trip by its MongoDB ObjectId.
 */
const getTripById = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id).select('-__v');

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found',
      });
    }

    // Fetch creator info
    const creator = await User.findOne({ email: trip.createdBy }).select(
      'name age location bio travelStyle rating verified'
    );

    res.status(200).json({
      success: true,
      data: {
        ...trip.toObject(),
        creator: creator || null,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTrip,
  getTripsByEmail,
  getTripById,
};