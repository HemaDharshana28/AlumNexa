const router = require('express').Router();
const { getAlumni, getUserById, updateProfile, getAllUsers, toggleUserStatus, getDashboardStats } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

router.get('/alumni', protect, getAlumni);
router.get('/stats', protect, authorize('admin'), getDashboardStats);
router.get('/', protect, authorize('admin'), getAllUsers);
router.get('/:id', protect, getUserById);
router.put('/profile', protect, updateProfile);
router.put('/:id/toggle-status', protect, authorize('admin'), toggleUserStatus);

module.exports = router;
