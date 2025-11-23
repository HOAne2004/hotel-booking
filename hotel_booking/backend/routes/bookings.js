const express = require('express');
const { createBooking, completePayment, getBooking, cancelBooking, waitConfirm, confirmPayment, checkBookingStatus } = require('../controllers/bookingController');
const authMiddleware = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/create', authMiddleware, createBooking);
router.post('/complete', authMiddleware, completePayment);
router.get('/:id', authMiddleware, getBooking);
router.delete('/:id', authMiddleware, cancelBooking);
router.post('/wait-confirm', authMiddleware, waitConfirm);
router.get('/confirm/:bookingId', confirmPayment);
router.get('/:id/status', authMiddleware, checkBookingStatus);

module.exports = router;