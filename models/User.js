const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    password: { type: String, required: true, minlength: 6, select: false },
    name: { type: String, trim: true, default: '' },
    age: { type: Number, min: 18, max: 100 },
    location: { type: String, trim: true, default: '' },
    bio: { type: String, maxlength: 500, default: '' },
    interests: { type: [String], default: [] },
    travelStyle: {
      type: String,
      enum: ['budget', 'mid-range', 'luxury', 'backpacker', 'adventure', 'cultural'],
      default: 'budget',
    },
    budget: { type: Number, min: 0, default: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    verified: { type: Boolean, default: false },
    avatar: { type: String, default: '' },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
