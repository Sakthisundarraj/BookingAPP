// Check all rooms in database
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Room from './models/Room.js';

dotenv.config();

const checkRooms = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB\n');

        const allRooms = await Room.find();
        console.log(`Total rooms in database: ${allRooms.length}\n`);

        allRooms.forEach((room, index) => {
            console.log(`${index + 1}. ${room.title}`);
            console.log(`   Price: ${room.price}`);
            console.log(`   Status: ${room.status}`);
            console.log(`   Capacity: ${room.capacity}`);
            console.log(`   Images: ${room.images.length}`);
            console.log('');
        });

        // Check available rooms specifically
        const availableRooms = await Room.find({ status: 'available' });
        console.log(`\n✅ Available rooms: ${availableRooms.length}`);
        availableRooms.forEach((room, index) => {
            console.log(`   ${index + 1}. ${room.title} - ${room.status}`);
        });

        process.exit(0);
    } catch (err) {
        console.error('❌ Error:', err);
        process.exit(1);
    }
};

checkRooms();
