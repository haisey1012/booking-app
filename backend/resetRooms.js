const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const sequelize = require('./config/database');
const Room = require('./models/Room');
const Booking = require('./models/Booking');

const resetRooms = async () => {
    try {
        await sequelize.authenticate();
        console.log('Database connected...');

        // 1. Delete all Bookings first (to avoid Foreign Key constraints)
        await Booking.destroy({ where: {}, truncate: true });
        console.log('All bookings cleared.');

        // 2. Delete all Rooms
        await Room.destroy({ where: {}, truncate: true, cascade: true });
        console.log('All rooms cleared.');

        // 3. Create specific rooms: Lầu 5 and Lầu 6
        const rooms = [
            { name: 'Lầu 5', capacity: 20, description: 'Phòng họp Lầu 5' },
            { name: 'Lầu 6', capacity: 20, description: 'Phòng họp Lầu 6' }
        ];

        await Room.bulkCreate(rooms);
        console.log('Created rooms: Lầu 5, Lầu 6');

        process.exit(0);
    } catch (error) {
        console.error('Error resetting rooms:', error);
        process.exit(1);
    }
};

resetRooms();