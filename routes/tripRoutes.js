const express = require('express');
const router = express.Router();

const {
  createTrip,
  getTripsByEmail,
} = require('../controllers/tripController');

// POST /api/trips → create new trip
router.post('/', createTrip);

// GET /api/trips/user/:email → get trips by user (SAFE & CLEAR)
router.get('/user/:email', getTripsByEmail);

module.exports = router;