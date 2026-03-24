const express = require('express');
const router = express.Router();

const {
  upsertUser,
  getUserByEmail,
  updateUser,
  viewUserById,
} = require('../controllers/userController');

// POST /api/users → create or find user
router.post('/', upsertUser);

// IMPORTANT: define specific routes BEFORE dynamic routes
// GET /api/users/view/:id → view another user profile
router.get('/view/:id', viewUserById);

// GET /api/users/:email → get user by email
router.get('/:email', getUserByEmail);

// PUT /api/users/:email → update user profile
router.put('/:email', updateUser);

module.exports = router;