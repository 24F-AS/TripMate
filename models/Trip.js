const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema(
  {
    destination: {
      city: { type: String, required: true, trim: true },
      country: { type: String, required: true, trim: true },
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    budget: { type: Number, required: true, min: 0 },
    interests: { type: [String], default: [] },
    travelStyle: {
      type: String,
      enum: ['budget', 'mid-range', 'luxury', 'backpacker', 'adventure', 'cultural'],
      default: 'budget',
    },
    createdBy: { type: String, required: true, lowercase: true, trim: true },
  },
  { timestamps: true }
);

tripSchema.pre('save', function (next) {
  if (this.endDate <= this.startDate) return next(new Error('End date must be after start date'));
  next();
});

module.exports = mongoose.model('Trip', tripSchema);
