const express = require('express');
const router = express.Router();

const {
  sendRequest,
  acceptRequest,
  rejectRequest,
  getConnections,
} = require('../controllers/connectionController');

// POST /api/connections/send → send request
router.post('/send', sendRequest);

// PUT /api/connections/accept/:requestId → accept request
router.put('/accept/:requestId', acceptRequest);

// PUT /api/connections/reject/:requestId → reject request
router.put('/reject/:requestId', rejectRequest);

// GET /api/connections/user/:email → get user connections (matches)
router.get('/user/:email', getConnections);

module.exports = router;