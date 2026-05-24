const router = require('express').Router();
const {
  createEvent, getEvents, getEventById, updateEvent,
  deleteEvent, registerForEvent, unregisterFromEvent, getAllEventsAdmin
} = require('../controllers/eventController');
const { protect, authorize } = require('../middleware/auth');

router.get('/admin/all', protect, authorize('admin'), getAllEventsAdmin);
router.get('/', protect, getEvents);
router.get('/:id', protect, getEventById);
router.post('/', protect, authorize('admin', 'alumni'), createEvent);
router.put('/:id', protect, authorize('admin', 'alumni'), updateEvent);
router.delete('/:id', protect, authorize('admin'), deleteEvent);
router.post('/:id/register', protect, registerForEvent);
router.delete('/:id/unregister', protect, unregisterFromEvent);

module.exports = router;
