const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const sequelize = require('./config/database');
const User = require('./models/User');
const Booking = require('./models/Booking');
const Room = require('./models/Room');

const debug = async () => {
    try {
        await sequelize.authenticate();
        console.log('DB Connected.');

        const users = await User.findAll();
        console.log('--- USERS ---');
        users.forEach(u => console.log(`ID: ${u.id}, Username: ${u.username}, Role: ${u.role}`));

        const bookings = await Booking.findAll({
            where: { userId: 1 }, // Simulate admin user
            include: [
                { model: Room, attributes: ['name', 'capacity'] },
                { model: User, attributes: ['username'] } // Removed email
            ],
            order: [['createdAt', 'DESC']],
        });
        console.log('--- BOOKINGS QUERY TEST ---');
        if (bookings.length === 0) {
            console.log('No bookings found for User 1');
        } else {
            console.log(`Found ${bookings.length} bookings.`);
            bookings.forEach(b => {
                console.log(`ID: ${b.id}, Room: ${b.Room ? b.Room.name : 'null'}, User: ${b.User ? b.User.username : 'null'}`);
            });
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        process.exit();
    }
};

debug();