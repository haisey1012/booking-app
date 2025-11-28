const express = require('express');
const router = express.Router();
const {
    getRooms,
    createRoom,
    createBooking,
    getUserBookings,
    getRoomBookings,
} = require('../controllers/roomController');
const { protect, admin } = require('../middleware/authMiddleware');

// Room routes
router.route('/rooms').get(getRooms).post(protect, admin, createRoom);

// Booking routes
router.route('/bookings').post(protect, createBooking);
router.route('/bookings/my').get(protect, getUserBookings);
router.route('/rooms/:roomId/bookings').get(protect, getRoomBookings);

module.exports = router;