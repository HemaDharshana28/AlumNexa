const mongoose = require('mongoose');

const preloadedRegSchema = new mongoose.Schema({
  registrationNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true,
  },
  assignedName: {
    type: String,
    trim: true,
  },
  graduationYear: {
    type: Number,
  },
  department: {
    type: String,
  },
  degree: {
    type: String,
  },
  isUsed: {
    type: Boolean,
    default: false,
  },
  usedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('PreloadedReg', preloadedRegSchema);
