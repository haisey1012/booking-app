const Room = require('./models/Room');
const sequelize = require('./config/database');

const seedRooms = async () => {
    try {
        await sequelize.authenticate();
        console.log('Database connected...');

        const roomsToCreate = [
            { name: 'Meeting Room Floor 5', capacity: 10, description: 'Meeting room on the 5th floor' },
            { name: 'Meeting Room Floor 6', capacity: 12, description: 'Meeting room on the 6th floor' }
        ];

        for (const roomData of roomsToCreate) {
            const [room, created] = await Room.findOrCreate({
                where: { name: roomData.name },
                defaults: roomData
            });
            if (created) {
                console.log(`Created: ${room.name}`);
            } else {
                console.log(`Already exists: ${room.name}`);
            }
        }

        process.exit(0);
    } catch (error) {
        console.error('Error seeding rooms:', error);
        process.exit(1);
    }
};

seedRooms();
