const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Event title is required'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Event description is required'],
  },
  eventType: {
    type: String,
    enum: ['reunion', 'webinar', 'workshop', 'networking', 'seminar', 'other'],
    default: 'other',
  },
  date: {
    type: Date,
    required: [true, 'Event date is required'],
  },
  endDate: {
    type: Date,
  },
  location: {
    type: String,
  },
  isVirtual: {
    type: Boolean,
    default: false,
  },
  virtualLink: {
    type: String,
  },
  coverImage: {
    type: String,
  },
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  registrations: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    registeredAt: { type: Date, default: Date.now },
    attended: { type: Boolean, default: false },
  }],
  maxCapacity: {
    type: Number,
    default: 0, // 0 = unlimited
  },
  isPublished: {
    type: Boolean,
    default: false,
  },
  tags: [String],
}, {
  timestamps: true,
});

module.exports = mongoose.model('Event', eventSchema);
