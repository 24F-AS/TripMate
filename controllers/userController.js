const User = require('../models/User');

/**
 * POST /api/users
 * Find-or-create user by email.
 */
const upsertUser = async (req, res, next) => {
  try {
    const {
      email,
      name,
      age,
      location,
      bio,
      interests,
      travelStyle,
      budget,
    } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check if user exists
    let user = await User.findOne({ email: normalizedEmail });

    if (user) {
      return res.status(200).json({
        success: true,
        message: 'Welcome back! Existing user found.',
        isNewUser: false,
        data: user,
      });
    }

    // Create new user
    user = await User.create({
      email: normalizedEmail,
      name: name || '',
      age,
      location: location || '',
      bio: bio || '',
      interests: interests || [],
      travelStyle: travelStyle || 'budget',
      budget: budget || 0,
    });

    return res.status(201).json({
      success: true,
      message: 'Profile created successfully.',
      isNewUser: true,
      data: user,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A user with this email already exists.',
      });
    }
    next(error);
  }
};

/**
 * GET /api/users/:email
 */
const getUserByEmail = async (req, res, next) => {
  try {
    const email = req.params.email.toLowerCase().trim();

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/users/:email
 */
const updateUser = async (req, res, next) => {
  try {
    const email = req.params.email.toLowerCase().trim();

    // Prevent email change
    delete req.body.email;

    const updatedUser = await User.findOneAndUpdate(
      { email },
      { $set: req.body },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/users/view/:id
 */
const viewUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-__v');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  upsertUser,
  getUserByEmail,
  updateUser,
  viewUserById,
};