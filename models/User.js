const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },

    name: {
      type: String,
      trim: true,
      default: '',
    },

    age: {
      type: Number,
      min: [18, 'Must be at least 18'],
      max: [100, 'Age must be realistic'],
    },

    location: {
      type: String,
      trim: true,
      default: '',
    },

    bio: {
      type: String,
      maxlength: [500, 'Bio cannot exceed 500 characters'],
      default: '',
    },

    interests: {
      type: [String],
      default: [],
    },

    travelStyle: {
      type: String,
      enum: ['budget', 'mid-range', 'luxury', 'backpacker', 'adventure', 'cultural'],
      default: 'budget',
    },

    budget: {
      type: Number,
      min: 0,
      default: 0,
    },

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    verified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('User', userSchema);