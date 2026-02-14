const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true
  },
  status: {
    type: String,
    enum: ['confirmed', 'cancelled', 'waitlisted'],
    default: 'confirmed'
  },
  registrationNumber: {
    type: String,
    unique: true
  },
  cancelledAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Compound unique index - one registration per user per event
registrationSchema.index({ user: 1, event: 1 }, { unique: true });
registrationSchema.index({ user: 1, status: 1 });
registrationSchema.index({ event: 1, status: 1 });

// Generate registration number before saving
registrationSchema.pre('save', async function (next) {
  if (!this.registrationNumber) {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    this.registrationNumber = `BC-${timestamp}-${random}`;
  }
  next();
});

module.exports = mongoose.model('Registration', registrationSchema);
