const Trip = require('../models/Trip');
const User = require('../models/User');
const { calculateMatch } = require('../utils/matchCalculator');

const explore = async (req, res, next) => {
  try {
    const { destination, interests, budget, startDate, endDate, email } = req.query;

    // ─── Build DB filter ──────────────────────────────────────────────────────
    const dbFilter = {};

    if (destination) {
      const regex = new RegExp(destination.trim(), 'i');
      dbFilter.$or = [
        { 'destination.city': regex },
        { 'destination.country': regex },
      ];
    }

    // FIXED DATE FILTER LOGIC
    if (startDate || endDate) {
      dbFilter.startDate = {};
      dbFilter.endDate = {};

      if (startDate) dbFilter.endDate.$gte = new Date(startDate);
      if (endDate) dbFilter.startDate.$lte = new Date(endDate);
    }

    if (budget) {
      const budgetNum = parseFloat(budget);
      if (!isNaN(budgetNum)) {
        dbFilter.budget = {
          $gte: budgetNum * 0.4,
          $lte: budgetNum * 1.6,
        };
      }
    }

    // ─── Fetch trips ───────────────────────────────────────────────────────────
    let candidateTrips = await Trip.find(dbFilter).lean();

    // ─── Resolve requesting user ──────────────────────────────────────────────
    let refUser = null;
    let refTrip = null;

    if (email) {
      const normalizedEmail = email.toLowerCase().trim();

      refUser = await User.findOne({ email: normalizedEmail }).lean();

      refTrip = await Trip.findOne({
        createdBy: normalizedEmail,
        startDate: { $gte: new Date() },
      })
        .sort({ startDate: 1 })
        .lean();

      // Remove own trips
      candidateTrips = candidateTrips.filter(
        (t) => t.createdBy !== normalizedEmail
      );
    }

    // ─── Build fallback reference ─────────────────────────────────────────────
    if (!refTrip && (destination || startDate || budget || interests)) {
      const interestArr = interests
        ? interests.split(',').map((i) => i.trim())
        : [];

      refTrip = {
        destination: destination
          ? { city: destination, country: destination }
          : null,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        budget: budget ? parseFloat(budget) : 0,
        interests: interestArr,
      };

      refUser = {
        interests: interestArr,
        budget: budget ? parseFloat(budget) : 0,
      };
    }

    // ─── Attach user + calculate match ─────────────────────────────────────────
    const userCache = {};

    const resultsWithScore = await Promise.all(
      candidateTrips.map(async (trip) => {
        // Get creator info
        if (!userCache[trip.createdBy]) {
          userCache[trip.createdBy] = await User.findOne({
            email: trip.createdBy,
          })
            .select(
              'name age location bio travelStyle budget interests rating verified'
            )
            .lean();
        }

        const candUser = userCache[trip.createdBy] || {};

        // Match score
        const matchPercentage =
          refTrip && refUser
            ? calculateMatch({
                refTrip,
                refUser,
                candTrip: trip,
                candUser,
              })
            : 0;

        return {
          tripId: trip._id,
          destination: trip.destination,
          startDate: trip.startDate,
          endDate: trip.endDate,
          budget: trip.budget,
          interests: trip.interests,
          matchPercentage,

          user: {
            id: candUser._id,
            name: candUser.name,
            age: candUser.age,
            location: candUser.location,
            bio: candUser.bio,
            travelStyle: candUser.travelStyle,
            rating: candUser.rating,
            verified: candUser.verified,
          },
        };
      })
    );

    // Sort results
    resultsWithScore.sort((a, b) => b.matchPercentage - a.matchPercentage);

    res.status(200).json({
      success: true,
      count: resultsWithScore.length,
      data: resultsWithScore,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { explore };