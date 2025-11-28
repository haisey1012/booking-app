const Room = require('../models/Room');
const Booking = require('../models/Booking');
const User = require('../models/User');
const { Op } = require('sequelize');

// @desc    Get all rooms
// @route   GET /api/rooms
// @access  Public
const getRooms = async (req, res) => {
    try {
        const rooms = await Room.findAll();
        res.status(200).json(rooms);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Create a new room
// @route   POST /api/rooms
// @access  Private/Admin
const createRoom = async (req, res) => {
    const { name, capacity, description } = req.body;

    if (!name || !capacity) {
        return res.status(400).json({ message: 'Please enter all required fields: name and capacity' });
    }

    try {
        const roomExists = await Room.findOne({ where: { name } });
        if (roomExists) {
            return res.status(400).json({ message: 'Room with this name already exists' });
        }

        const room = await Room.create({ name, capacity, description });
        res.status(201).json(room);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Create a new booking
// @route   POST /api/bookings
// @access  Private
const createBooking = async (req, res) => {
    const { roomId, startTime, endTime, description } = req.body;
    const userId = req.user.id; // User ID from authenticated token

    if (!roomId || !startTime || !endTime) {
        return res.status(400).json({ message: 'Please provide room, start time, and end time' });
    }

    // Validate if startTime is before endTime
    if (new Date(startTime) >= new Date(endTime)) {
        return res.status(400).json({ message: 'End time must be after start time' });
    }

    try {
        const room = await Room.findByPk(roomId);
        if (!room) {
            return res.status(404).json({ message: 'Room not found' });
        }

        // Check for overlapping bookings for the same room
        const overlappingBooking = await Booking.findOne({
            where: {
                roomId,
                [Op.or]: [
                    {
                        startTime: {
                            [Op.lt]: new Date(endTime), // Existing booking starts before new booking ends
                        },
                        endTime: {
                            [Op.gt]: new Date(startTime), // Existing booking ends after new booking starts
                        },
                    },
                ],
            },
        });

        if (overlappingBooking) {
            return res.status(409).json({ message: 'Room is already booked for the selected time slot' });
        }

        const booking = await Booking.create({
            userId,
            roomId,
            startTime: new Date(startTime),
            endTime: new Date(endTime),
            description,
            status: 'confirmed', // Default to confirmed, or 'pending' if manual approval is needed
        });

        res.status(201).json(booking);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get bookings for the authenticated user
// @route   GET /api/bookings/my
// @access  Private
const getUserBookings = async (req, res) => {
    try {
        const bookings = await Booking.findAll({
            where: { userId: req.user.id },
            include: [
                { model: Room, attributes: ['name', 'capacity'] },
                { model: User, attributes: ['username'] }
            ],
            order: [['createdAt', 'DESC']],
        });
        res.status(200).json(bookings);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get all bookings for a specific room
// @route   GET /api/rooms/:roomId/bookings
// @access  Private/Admin
const getRoomBookings = async (req, res) => {
    const { roomId } = req.params;

    try {
        const room = await Room.findByPk(roomId);
        if (!room) {
            return res.status(404).json({ message: 'Room not found' });
        }

        const bookings = await Booking.findAll({
            where: { roomId },
            include: [{ model: User, attributes: ['username'] }],
        });
        res.status(200).json(bookings);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};


module.exports = {
    getRooms,
    createRoom,
    createBooking,
    getUserBookings,
    getRoomBookings,
};
