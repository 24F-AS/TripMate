const express = require('express');
const router = express.Router();

const { getTripById } = require('../controllers/tripController');

// GET /api/trip/:id – single trip by ObjectId
router.get('/:id', getTripById);

module.exports = router;
