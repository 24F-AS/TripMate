const express = require('express');
const {
  sendConnectionRequest,
  acceptConnection,
  rejectConnection,
  getConnectionsByEmail,
  getPendingRequests,
} = require('../controllers/connectionController');

const router = express.Router();

router.post('/send', sendConnectionRequest);
router.put('/accept/:id', acceptConnection);
router.put('/reject/:id', rejectConnection);
router.get('/pending/:email', getPendingRequests);
router.get('/:email', getConnectionsByEmail);

module.exports = router;
