const Trip = require('../models/Trip');
const User = require('../models/User');
const Connection = require('../models/Connection');
const { calculateMatch } = require('../utils/matchCalculator');

const normalizeText = (value = '') => String(value).trim().toLowerCase();

const datesOverlap = (startA, endA, startB, endB) => {
  const aStart = new Date(startA);
  const aEnd = new Date(endA);
  const bStart = new Date(startB);
  const bEnd = new Date(endB);

  if (
    Number.isNaN(aStart.getTime()) ||
    Number.isNaN(aEnd.getTime()) ||
    Number.isNaN(bStart.getTime()) ||
    Number.isNaN(bEnd.getTime())
  ) {
    return false;
  }

  return aStart <= bEnd && bStart <= aEnd;
};

const getReferenceTrip = async (query) => {
  if (query.tripId) {
    return Trip.findById(query.tripId);
  }

  if (query.email) {
    return Trip.findOne({ createdBy: normalizeText(query.email) }).sort({ startDate: 1, createdAt: -1 });
  }

  return null;
};

const exploreTrips = async (req, res, next) => {
  try {
    const {
      email,
      destination,
      startDate,
      endDate,
      minBudget,
      maxBudget,
      travelStyle,
      interests,
      sortBy = 'best-match',
    } = req.query;

    const currentEmail = normalizeText(email);
    const referenceTrip = await getReferenceTrip(req.query);
    const referenceUser = currentEmail ? await User.findOne({ email: currentEmail }).select('-password') : null;

    const query = {};
    if (currentEmail) {
      query.createdBy = { $ne: currentEmail };
    }

    const trips = await Trip.find(query).sort({ createdAt: -1 });
    const userEmails = [...new Set(trips.map((trip) => normalizeText(trip.createdBy)).filter(Boolean))];
    const users = await User.find({ email: { $in: userEmails } }).select('-password');
    const usersByEmail = new Map(users.map((user) => [normalizeText(user.email), user]));
    const userIds = users.map((user) => user._id);
    const acceptedConnections = referenceUser
      ? await Connection.find({
          status: 'accepted',
          $or: [
            { sender: referenceUser._id, receiver: { $in: userIds } },
            { receiver: referenceUser._id, sender: { $in: userIds } },
          ],
        })
      : [];
    const connectedUserIds = new Set(
      acceptedConnections.map((connection) =>
        String(connection.sender) === String(referenceUser?._id)
          ? String(connection.receiver)
          : String(connection.sender)
      )
    );

    const selectedStyles = String(travelStyle || '')
      .split(',')
      .map((style) => normalizeText(style))
      .filter(Boolean);

    const selectedInterests = String(interests || '')
      .split(',')
      .map((interest) => normalizeText(interest))
      .filter(Boolean);

    let results = trips
      .map((trip) => {
        const owner = usersByEmail.get(normalizeText(trip.createdBy));
        const tripObject = trip.toObject();
        const tripPreviewAllowed = referenceUser
          ? connectedUserIds.has(String(owner?._id || ''))
          : true;
        const matchScore =
          referenceTrip && referenceUser && owner
            ? calculateMatch({
                refTrip: referenceTrip,
                refUser: referenceUser,
                candTrip: trip,
                candUser: owner,
              })
            : 0;

        return {
          ...tripObject,
          user: owner || null,
          matchScore,
          tripPreviewAllowed,
          _tripData: tripObject,
          destination: tripPreviewAllowed ? tripObject.destination : null,
          startDate: tripPreviewAllowed ? tripObject.startDate : null,
          endDate: tripPreviewAllowed ? tripObject.endDate : null,
          budget: tripPreviewAllowed ? tripObject.budget : null,
          interests: tripPreviewAllowed ? tripObject.interests : [],
        };
      })
      .filter((item) => item.user);

    if (destination) {
      const dest = normalizeText(destination);
      results = results.filter((item) => {
        const city = normalizeText(item._tripData?.destination?.city);
        const country = normalizeText(item._tripData?.destination?.country);
        return city.includes(dest) || country.includes(dest);
      });
    }

    if (startDate && endDate) {
      results = results.filter((item) =>
        datesOverlap(startDate, endDate, item._tripData?.startDate, item._tripData?.endDate)
      );
    } else if (startDate) {
      const start = new Date(startDate);
      results = results.filter((item) => new Date(item._tripData?.endDate) >= start);
    } else if (endDate) {
      const end = new Date(endDate);
      results = results.filter((item) => new Date(item._tripData?.startDate) <= end);
    }

    if (minBudget !== undefined && minBudget !== '') {
      results = results.filter((item) => Number(item._tripData?.budget) >= Number(minBudget));
    }

    if (maxBudget !== undefined && maxBudget !== '') {
      results = results.filter((item) => Number(item._tripData?.budget) <= Number(maxBudget));
    }

    if (selectedStyles.length) {
      results = results.filter((item) =>
        selectedStyles.includes(normalizeText(item._tripData?.travelStyle))
      );
    }

    if (selectedInterests.length) {
      results = results.filter((item) => {
        const tripInterests = (item._tripData?.interests || []).map(normalizeText);
        const userInterests = (item.user?.interests || []).map(normalizeText);
        const combined = new Set([...tripInterests, ...userInterests]);
        return selectedInterests.some((interest) => combined.has(interest));
      });
    }

    results.sort((a, b) => {
      if (sortBy === 'nearest-date') {
        return new Date(a._tripData?.startDate) - new Date(b._tripData?.startDate);
      }
      if (sortBy === 'lowest-budget') {
        return Number(a._tripData?.budget) - Number(b._tripData?.budget);
      }
      if (sortBy === 'highest-budget') {
        return Number(b._tripData?.budget) - Number(a._tripData?.budget);
      }
      return Number(b.matchScore) - Number(a.matchScore);
    });

    return res.json({
      success: true,
      message: 'Explore results fetched successfully',
      data: results.map(({ _tripData, ...item }) => item),
      count: results.length,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  exploreTrips,
};
