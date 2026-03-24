const mongoose = require('mongoose');

const connectionSchema = new mongoose.Schema(
  {
    // ObjectId references to User documents
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

// Prevent duplicate connection requests (A → B only once)
connectionSchema.index({ sender: 1, receiver: 1 }, { unique: true });

// OPTIONAL: Prevent reverse duplicates (A→B and B→A)
connectionSchema.pre('save', async function (next) {
  const existing = await mongoose.model('Connection').findOne({
    sender: this.receiver,
    receiver: this.sender,
  });

  if (existing) {
    return next(new Error('Connection already exists between these users'));
  }

  next();
});

module.exports = mongoose.model('Connection', connectionSchema);