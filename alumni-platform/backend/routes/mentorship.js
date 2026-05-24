const router = require('express').Router();
const { sendRequest, getMyRequests, respondToRequest, getAllMentorships } = require('../controllers/mentorshipController');
const { protect, authorize } = require('../middleware/auth');

router.get('/admin/all', protect, authorize('admin'), getAllMentorships);
router.get('/', protect, getMyRequests);
router.post('/', protect, sendRequest);
router.put('/:id/respond', protect, authorize('alumni'), respondToRequest);

module.exports = router;
