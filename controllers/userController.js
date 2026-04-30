const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const sanitizeUser = (user) => {
  const userObject = user.toObject ? user.toObject() : user;
  delete userObject.password;
  return userObject;
};

const registerUser = async (req, res, next) => {
  try {
    const { email, password, name, age, location, bio, interests, travelStyle, budget } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
        data: null,
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists',
        data: null,
      });
    }

    const user = await User.create({
      email,
      password,
      name,
      age,
      location,
      bio,
      interests: Array.isArray(interests) ? interests : [],
      travelStyle,
      budget,
    });

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
        data: null,
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
        data: null,
      });
    }

    return res.json({
      success: true,
      message: 'Login successful',
      data: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

const getUserByEmail = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.params.email.toLowerCase().trim() }).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        data: null,
      });
    }

    return res.json({
      success: true,
      message: 'User fetched successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const allowedFields = [
      'name',
      'age',
      'location',
      'bio',
      'interests',
      'travelStyle',
      'budget',
      'rating',
      'verified',
      'avatar',
    ];

    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.interests && !Array.isArray(updates.interests)) {
      updates.interests = [];
    }

    const user = await User.findOneAndUpdate(
      { email: req.params.email.toLowerCase().trim() },
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        data: null,
      });
    }

    return res.json({
      success: true,
      message: 'Profile updated successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required',
        data: null,
      });
    }

    const user = await User.findOne({ email: req.params.email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        data: null,
      });
    }

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect',
        data: null,
      });
    }

    user.password = newPassword;
    await user.save();

    return res.json({
      success: true,
      message: 'Password changed successfully',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        data: null,
      });
    }

    return res.json({
      success: true,
      message: 'User fetched successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const uploadAvatar = async (req, res, next) => {
  try {
    const email = req.params.email.toLowerCase().trim();

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an image file',
        data: null,
      });
    }

    const user = await User.findOne({ email }).select('-password');
    if (!user) {
      const uploadedPath = path.join(process.cwd(), req.file.path);
      if (fs.existsSync(uploadedPath)) {
        fs.unlinkSync(uploadedPath);
      }

      return res.status(404).json({
        success: false,
        message: 'User not found',
        data: null,
      });
    }

    user.avatar = `/${req.file.path.replace(/\\/g, '/')}`;
    await user.save();

    return res.json({
      success: true,
      message: 'Profile photo updated successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserByEmail,
  updateUser,
  changePassword,
  getUserById,
  uploadAvatar,
};
