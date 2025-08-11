const mongoose = require('mongoose');

const UserEventInterestSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true
  }
}, { 
  timestamps: true 
});

// Create a compound index to ensure a user can only be interested in an event once
UserEventInterestSchema.index({ user: 1, event: 1 }, { unique: true });

module.exports = mongoose.model('UserEventInterest', UserEventInterestSchema); 