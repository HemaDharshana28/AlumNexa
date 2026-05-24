const User = require('../models/User');
const PreloadedReg = require('../models/PreloadedReg');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

// @desc    Register alumni (requires valid reg number)
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { name, email, password, registrationNumber, mobile } = req.body;

    // Check if reg number is preloaded and not used
    const preloaded = await PreloadedReg.findOne({
      registrationNumber: registrationNumber.toUpperCase(),
      isUsed: false,
    });

    if (!preloaded) {
      return res.status(400).json({
        success: false,
        message: 'Registration number not found or already used. Contact admin.',
      });
    }

    // Check if email already exists
    const emailExists = await User.findOne({ email });
    if (emailExists) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      registrationNumber: registrationNumber.toUpperCase(),
      mobile,
      role: 'alumni',
      graduationYear: preloaded.graduationYear,
      department: preloaded.department,
      degree: preloaded.degree,
    });

    // Mark reg number as used
    preloaded.isUsed = true;
    preloaded.usedBy = user._id;
    await preloaded.save();

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        registrationNumber: user.registrationNumber,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Register student (no reg number needed)
// @route   POST /api/auth/register-student
// @access  Public
exports.registerStudent = async (req, res) => {
  try {
    const { name, email, password, mobile, department, degree } = req.body;

    const emailExists = await User.findOne({ email });
    if (emailExists) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const user = await User.create({
      name, email, password, mobile, department, degree, role: 'student',
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password required' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (!user.isActive) {
      return res.status(401).json({ success: false, message: 'Account deactivated' });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        registrationNumber: user.registrationNumber,
        profileComplete: user.profileComplete,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update mobile number
// @route   PUT /api/auth/update-mobile
// @access  Private
exports.updateMobile = async (req, res) => {
  try {
    const { mobile } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { mobile, mobileVerified: false },
      { new: true }
    );
    res.json({ success: true, message: 'Mobile updated', user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update password
// @route   PUT /api/auth/update-password
// @access  Private
exports.updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id).select('+password');
    if (!(await user.comparePassword(currentPassword))) {
      return res.status(401).json({ success: false, message: 'Current password incorrect' });
    }
    user.password = newPassword;
    await user.save();
    const token = generateToken(user._id);
    res.json({ success: true, message: 'Password updated', token });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
