const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema(
  {
    destination: {
      city: {
        type: String,
        required: [true, 'City is required'],
        trim: true,
      },
      country: {
        type: String,
        required: [true, 'Country is required'],
        trim: true,
      },
    },

    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },

    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },

    budget: {
      type: Number,
      required: [true, 'Budget is required'],
      min: 0,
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

    // Email of the user who created this trip
    createdBy: {
      type: String,
      required: [true, 'Creator email is required'],
      lowercase: true,
      trim: true,
    },
  },
  { timestamps: true }
);

// Ensure endDate is after startDate
tripSchema.pre('save', function (next) {
  if (this.endDate <= this.startDate) {
    return next(new Error('End date must be after start date'));
  }
  next();
});

module.exports = mongoose.model('Trip', tripSchema);