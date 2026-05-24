const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  registrationNumber: {
    type: String,
    unique: true,
    sparse: true,
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6,
    select: false,
  },
  role: {
    type: String,
    enum: ['admin', 'alumni', 'student'],
    default: 'student',
  },
  mobile: {
    type: String,
    trim: true,
  },
  mobileVerified: {
    type: Boolean,
    default: false,
  },
  profilePicture: {
    type: String,
    default: '',
  },
  bio: {
    type: String,
    maxlength: 500,
  },
  graduationYear: {
    type: Number,
  },
  degree: {
    type: String,
  },
  department: {
    type: String,
  },
  currentCompany: {
    type: String,
  },
  currentRole: {
    type: String,
  },
  location: {
    type: String,
  },
  linkedIn: {
    type: String,
  },
  skills: [String],
  isActive: {
    type: Boolean,
    default: true,
  },
  profileComplete: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

// Hash password before saving
// userSchema.pre('save', async function (next) {
//   if (!this.isModified('password')) return next();
//   this.password = await bcrypt.hash(this.password, 12);
//   next();
// });

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
