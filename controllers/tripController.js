const Trip = require('../models/Trip');

const formatTripResponse = (trip) => ({
  ...trip.toObject(),
});

const createTrip = async (req, res, next) => {
  try {
    const { city, country, startDate, endDate, budget, interests, travelStyle, createdBy } = req.body;

    if (!city || !country || !startDate || !endDate || budget === undefined || !createdBy) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required trip details',
        data: null,
      });
    }

    const trip = await Trip.create({
      destination: {
        city,
        country,
      },
      startDate,
      endDate,
      budget,
      interests: Array.isArray(interests) ? interests : [],
      travelStyle,
      createdBy,
    });

    return res.status(201).json({
      success: true,
      message: 'Trip created successfully',
      data: formatTripResponse(trip),
    });
  } catch (error) {
    next(error);
  }
};

const getTripsByEmail = async (req, res, next) => {
  try {
    const trips = await Trip.find({ createdBy: req.params.email.toLowerCase().trim() }).sort({
      startDate: 1,
      createdAt: -1,
    });

    return res.json({
      success: true,
      message: 'Trips fetched successfully',
      data: trips.map(formatTripResponse),
      count: trips.length,
    });
  } catch (error) {
    next(error);
  }
};

const updateTrip = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { email, city, country, startDate, endDate, budget, interests, travelStyle } = req.body;

    const trip = await Trip.findById(id);
    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found',
        data: null,
      });
    }

    if (!email || trip.createdBy !== String(email).toLowerCase().trim()) {
      return res.status(403).json({
        success: false,
        message: 'You are not allowed to update this trip',
        data: null,
      });
    }

    if (city !== undefined) trip.destination.city = city;
    if (country !== undefined) trip.destination.country = country;
    if (startDate !== undefined) trip.startDate = startDate;
    if (endDate !== undefined) trip.endDate = endDate;
    if (budget !== undefined) trip.budget = budget;
    if (interests !== undefined) trip.interests = Array.isArray(interests) ? interests : [];
    if (travelStyle !== undefined) trip.travelStyle = travelStyle;

    if (new Date(trip.endDate) <= new Date(trip.startDate)) {
      return res.status(400).json({
        success: false,
        message: 'End date must be after start date',
        data: null,
      });
    }

    await trip.save();

    return res.json({
      success: true,
      message: 'Trip updated',
      data: formatTripResponse(trip),
    });
  } catch (error) {
    next(error);
  }
};

const deleteTrip = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { email } = req.query;

    const trip = await Trip.findById(id);
    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found',
        data: null,
      });
    }

    if (!email || trip.createdBy !== String(email).toLowerCase().trim()) {
      return res.status(403).json({
        success: false,
        message: 'You are not allowed to delete this trip',
        data: null,
      });
    }

    await trip.deleteOne();

    return res.json({
      success: true,
      message: 'Trip deleted',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTrip,
  getTripsByEmail,
  updateTrip,
  deleteTrip,
};
