const router = require('express').Router();
const { register, registerStudent, login, getMe, updateMobile, updatePassword } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/register-student', registerStudent);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/update-mobile', protect, updateMobile);
router.put('/update-password', protect, updatePassword);

module.exports = router;
