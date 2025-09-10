const express = require('express');
const { 
  createBooking, 
  getUserBookings, 
  updateBooking, 
  cancelBooking 
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, authorize('customer'), createBooking);

router.get('/my', protect, authorize('customer'), getUserBookings);

router.put('/:id', protect, authorize('customer'), updateBooking);

router.delete('/:id', protect, authorize('customer'), cancelBooking);

module.exports = router;