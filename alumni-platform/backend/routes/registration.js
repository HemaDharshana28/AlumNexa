const router = require('express').Router();
const { addRegNumbers, addSingleRegNumber, getRegNumbers, deleteRegNumber, verifyRegNumber } = require('../controllers/regController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, authorize('admin'), getRegNumbers);
router.post('/', protect, authorize('admin'), addSingleRegNumber);
router.post('/bulk', protect, authorize('admin'), addRegNumbers);
router.post('/verify', verifyRegNumber); // public - used during registration
router.delete('/:id', protect, authorize('admin'), deleteRegNumber);

module.exports = router;
