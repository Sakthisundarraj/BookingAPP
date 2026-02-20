import mongoose from "mongoose";
import dotenv from "dotenv";
import Admin from "./models/Admin.js";

dotenv.config();

const createDefaultAdmin = async () => {
    try {
        if (!process.env.MONGO_URI) {
            console.error("❌ Error: MONGO_URI is not set in .env file");
            process.exit(1);
        }

        console.log("🔄 Connecting to MongoDB...");
        await mongoose.connect(process.env.MONGO_URI);
        console.log("✅ Connected to MongoDB");

        const email = "admin@gmail.com";
        const password = "admin123";
        const name = "Super Admin";

        // Check if admin exists
        const existingAdmin = await Admin.findOne({ email });
        if (existingAdmin) {
            console.log(`⚠️  Admin with email "${email}" already exists.`);
            console.log("   Exiting without creating new admin.");
            process.exit(0);
        }

        // Create new admin
        const newAdmin = new Admin({
            name,
            email,
            password_hash: password, // Will be hashed by pre-save hook
            role: "superadmin",
            phone: "1234567890"
        });

        await newAdmin.save();

        console.log("\n🎉 Admin created successfully!");
        console.log("   ------------------------");
        console.log(`   Email:    ${email}`);
        console.log(`   Password: ${password}`);
        console.log("   ------------------------");
        console.log("   You can now login to the Admin Dashboard.");

        process.exit(0);
    } catch (err) {
        console.error("❌ Error creating admin:", err);
        process.exit(1);
    }
};

createDefaultAdmin();
