const express = require('express');
const { exploreTrips } = require('../controllers/exploreController');

const router = express.Router();

router.get('/', exploreTrips);

module.exports = router;
