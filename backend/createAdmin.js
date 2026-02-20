// Script to create an admin account for Admincheck
import mongoose from "mongoose";
import dotenv from "dotenv";
import Admincheck from "./models/Admincheck.js";

dotenv.config();

const createAdmin = async () => {
  try {
    // Check if MONGO_URI is set
    if (!process.env.MONGO_URI) {
      console.error("❌ Error: MONGO_URI is not set in .env file");
      console.log("\n📝 Please add MONGO_URI to your backend/.env file:");
      console.log("   For local MongoDB: mongodb://localhost:27017/baannimbus");
      console.log("   For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/baannimbus");
      process.exit(1);
    }

    // Connect to MongoDB
    console.log("🔄 Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Default admin credentials - Strong defaults
    const username = process.argv[2] || "baannimbus_admin";
    const password = process.argv[3] || "BaanNimbus@2024#Secure";

    // Check if admin already exists
    const existing = await Admincheck.findOne({ username });
    if (existing) {
      console.log(`❌ Admin with username "${username}" already exists`);
      process.exit(1);
    }

    // Create new admin
    const admin = new Admincheck({
      username,
      password, // Stored as plain text in this model
    });

    await admin.save();
    console.log(`✅ Admin created successfully!`);
    console.log(`   Username: ${username}`);
    console.log(`   Password: ${password}`);
    console.log(`\n⚠️  Note: Password is stored in plain text. Keep it secure!`);

    process.exit(0);
  } catch (err) {
    console.error("❌ Error:", err.message);
    process.exit(1);
  }
};

createAdmin();

