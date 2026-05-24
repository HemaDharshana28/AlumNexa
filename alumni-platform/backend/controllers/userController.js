const User = require('../models/User');

// @desc    Get all alumni (searchable)
// @route   GET /api/users/alumni
// @access  Private
exports.getAlumni = async (req, res) => {
  try {
    const { search, department, graduationYear, skills, page = 1, limit = 12 } = req.query;
    const query = { role: 'alumni', isActive: true };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { currentCompany: { $regex: search, $options: 'i' } },
        { currentRole: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }
    if (department) query.department = { $regex: department, $options: 'i' };
    if (graduationYear) query.graduationYear = Number(graduationYear);
    if (skills) query.skills = { $in: skills.split(',') };

    const total = await User.countDocuments(query);
    const alumni = await User.find(query)
      .select('-password')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      alumni,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user profile by ID
// @route   GET /api/users/:id
// @access  Private
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update own profile
// @route   PUT /api/users/profile
// @access  Private
exports.updateProfile = async (req, res) => {
  try {
    const allowedFields = [
      'name', 'bio', 'mobile', 'currentCompany', 'currentRole',
      'location', 'linkedIn', 'skills', 'profilePicture', 'department', 'degree', 'graduationYear',
    ];
    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    // Check if profile is complete
    const requiredFields = ['name', 'bio', 'currentCompany', 'currentRole', 'location'];
    const user = await User.findById(req.user.id);
    const merged = { ...user.toObject(), ...updates };
    updates.profileComplete = requiredFields.every((f) => merged[f]);

    const updated = await User.findByIdAndUpdate(req.user.id, updates, { new: true });
    res.json({ success: true, user: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all users (admin)
// @route   GET /api/users
// @access  Admin
exports.getAllUsers = async (req, res) => {
  try {
    const { role, page = 1, limit = 20, search } = req.query;
    const query = {};
    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    res.json({ success: true, total, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Toggle user active status (admin)
// @route   PUT /api/users/:id/toggle-status
// @access  Admin
exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}`, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get dashboard stats (admin)
// @route   GET /api/users/stats
// @access  Admin
exports.getDashboardStats = async (req, res) => {
  try {
    const [totalAlumni, totalStudents, totalAdmins] = await Promise.all([
      User.countDocuments({ role: 'alumni', isActive: true }),
      User.countDocuments({ role: 'student', isActive: true }),
      User.countDocuments({ role: 'admin' }),
    ]);

    const recentAlumni = await User.find({ role: 'alumni' })
      .select('name email department graduationYear createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      stats: { totalAlumni, totalStudents, totalAdmins, total: totalAlumni + totalStudents },
      recentAlumni,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
