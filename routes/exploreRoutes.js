const express = require('express');
const router = express.Router();

const { explore } = require('../controllers/exploreController');

// GET /api/explore
// Query params: destination, interests, budget, startDate, endDate, email
router.get('/', explore);

module.exports = router;