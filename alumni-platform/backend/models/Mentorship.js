const mongoose = require('mongoose');

const mentorshipSchema = new mongoose.Schema({
  mentor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  mentee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'completed', 'cancelled'],
    default: 'pending',
  },
  message: {
    type: String,
    maxlength: 500,
  },
  goals: {
    type: String,
    maxlength: 1000,
  },
  domain: {
    type: String,
  },
  responseMessage: {
    type: String,
  },
  sessions: [{
    date: Date,
    notes: String,
    duration: Number, // in minutes
  }],
}, {
  timestamps: true,
});

module.exports = mongoose.model('Mentorship', mentorshipSchema);
