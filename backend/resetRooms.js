import mongoose from "mongoose";
import dotenv from "dotenv";
import Room from "./models/Room.js";

dotenv.config();

const checkAndResetRooms = async () => {
    try {
        if (!process.env.MONGO_URI) {
            console.error("❌ Error: MONGO_URI is not set");
            process.exit(1);
        }

        await mongoose.connect(process.env.MONGO_URI);
        console.log("✅ Connected to MongoDB");

        const rooms = await Room.find({});
        console.log("\n🔍 Current Room Statuses:");
        rooms.forEach(r => {
            console.log(`   - ${r.title}: ${r.status}`);
        });

        // Reset logic: explicit command to fix the user's "phantom unavailable" issue
        console.log("\n🛠 Resetting all rooms to 'available' status...");
        await Room.updateMany({}, { status: "available" });

        console.log("✅ All rooms have been reset to 'available'. Bookings will now be the sole source of 'Sold Out' status.");

        process.exit(0);
    } catch (err) {
        console.error("❌ Error:", err);
        process.exit(1);
    }
};

checkAndResetRooms();
