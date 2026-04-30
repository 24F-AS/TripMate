const express = require('express');
const {
  createTrip,
  getTripsByEmail,
  updateTrip,
  deleteTrip,
} = require('../controllers/tripController');

const router = express.Router();

router.post('/', createTrip);
router.get('/:email', getTripsByEmail);
router.put('/:id', updateTrip);
router.delete('/:id', deleteTrip);

module.exports = router;
