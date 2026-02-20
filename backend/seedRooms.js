// Script to add sample rooms to the database
import mongoose from "mongoose";
import dotenv from "dotenv";
import Room from "./models/Room.js";
import path from "path";
import { fileURLToPath } from "url";

// Robustly load .env from the backend directory regardless of where script is run
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, ".env") });

const sampleRooms = [
  {
    title: "Saeng Chan",
    rating: "4.9",
    price: "₹5,500/night",
    description: "Experience tranquility in our beautifully designed Saeng Chan room, featuring traditional Malnad architecture with modern amenities. Perfect for couples seeking a peaceful retreat surrounded by nature.",
    includes: [
      "Complimentary breakfast",
      "Free WiFi",
      "Air conditioning",
      "Private bathroom",
      "Garden view",
      "Parking available"
    ],
    policy: [
      "Check-in: 2:00 PM",
      "Check-out: 11:00 AM",
      "No smoking",
      "Pets allowed with prior notice",
      "Children welcome"
    ],
    features: [
      "🏡 Traditional Architecture",
      "🌿 Garden View",
      "🛏️ King Size Bed",
      "🚿 Hot Water",
      "📺 Smart TV",
      "☕ Tea/Coffee Maker"
    ],
    images: [
      "/uploads/1762165462875-217067815.jpg",
      "/uploads/1762165462897-731825945.jpg",
      "/uploads/1762165462914-678463355.jpg"
    ],
    status: "available"
  },
  {
    title: "Taantawan",
    rating: "4.8",
    price: "₹6,000/night",
    description: "A spacious and elegant room with panoramic views of the surrounding gardens. Taantawan offers a perfect blend of comfort and luxury, ideal for families or groups looking for a memorable stay.",
    includes: [
      "Complimentary breakfast",
      "Free WiFi",
      "Air conditioning",
      "Private balcony",
      "Garden view",
      "Room service"
    ],
    policy: [
      "Check-in: 2:00 PM",
      "Check-out: 11:00 AM",
      "No smoking",
      "Pets allowed",
      "Extra bed available"
    ],
    isPetFriendly: true,
    features: [
      "🏡 Spacious Room",
      "🌳 Balcony View",
      "🛏️ Twin Beds",
      "🚿 Modern Bathroom",
      "📺 LED TV",
      "☕ Mini Bar"
    ],
    images: [
      "/uploads/1762165462932-932013747.jpg",
      "/uploads/1762165462954-506219955.jpg",
      "/uploads/1762165462981-624612801.jpg"
    ],
    status: "available"
  },
  {
    title: "Baanburee",
    rating: "4.9",
    price: "₹5,800/night",
    description: "Nestled in the heart of our property, Baanburee provides a cozy and intimate setting. This charming room features handcrafted furniture and offers direct access to our beautiful garden area.",
    includes: [
      "Complimentary breakfast",
      "Free WiFi",
      "Air conditioning",
      "Garden access",
      "Private entrance",
      "Parking available"
    ],
    policy: [
      "Check-in: 2:00 PM",
      "Check-out: 11:00 AM",
      "No smoking",
      "Pets welcome",
      "Children welcome"
    ],
    features: [
      "🏡 Cozy Design",
      "🌺 Garden Access",
      "🛏️ Queen Size Bed",
      "🚿 Rain Shower",
      "📺 Smart TV",
      "☕ Coffee Maker"
    ],
    images: [
      "/uploads/1762165764655-943713419.jpg",
      "/uploads/1762165764689-827885358.jpg",
      "/uploads/1762165764723-274373697.jpg"
    ],
    status: "available"
  },
  {
    title: "JamJuree",
    rating: "4.7",
    price: "₹6,200/night",
    description: "A premium room with stunning views and luxurious amenities. JamJuree is perfect for those seeking an elevated experience with modern comforts and traditional charm.",
    includes: [
      "Complimentary breakfast",
      "Free WiFi",
      "Air conditioning",
      "Private terrace",
      "Mountain view",
      "Concierge service"
    ],
    policy: [
      "Check-in: 2:00 PM",
      "Check-out: 11:00 AM",
      "No smoking",
      "Pets allowed",
      "Late checkout available"
    ],
    isPetFriendly: true,
    features: [
      "🏡 Premium Room",
      "⛰️ Mountain View",
      "🛏️ King Size Bed",
      "🚿 Jacuzzi",
      "📺 4K TV",
      "🍷 Wine Bar"
    ],
    images: [
      "/uploads/1762165764763-612941865.jpg",
      "/uploads/1762165764779-849193694.jpg",
      "/uploads/1762165764804-781870670.jpg"
    ],
    status: "available"
  },
  {
    title: "Chaba",
    rating: "4.8",
    price: "₹5,900/night",
    description: "Chaba offers a serene and peaceful environment with beautiful natural lighting. This room is designed for relaxation and features elegant decor inspired by local culture.",
    includes: [
      "Complimentary breakfast",
      "Free WiFi",
      "Air conditioning",
      "Natural lighting",
      "Garden view",
      "Yoga mat available"
    ],
    policy: [
      "Check-in: 2:00 PM",
      "Check-out: 11:00 AM",
      "No smoking",
      "Pets allowed",
      "Wellness focus"
    ],
    features: [
      "🏡 Serene Design",
      "☀️ Natural Light",
      "🛏️ Comfortable Bed",
      "🚿 Eco-friendly",
      "📺 Smart TV",
      "🧘 Yoga Space"
    ],
    images: [
      "/uploads/1762166037278-193750874.jpg",
      "/uploads/1762166037311-400313333.jpg",
      "/uploads/1762166037351-568638656.jpg"
    ],
    status: "available"
  },
  {
    title: "Leelawadee",
    rating: "4.9",
    price: "₹6,500/night",
    description: "Our most luxurious room, Leelawadee provides an exceptional experience with premium amenities and breathtaking views. Perfect for special occasions and romantic getaways.",
    includes: [
      "Complimentary breakfast",
      "Free WiFi",
      "Air conditioning",
      "Private pool access",
      "Panoramic view",
      "Butler service"
    ],
    policy: [
      "Check-in: 2:00 PM",
      "Check-out: 11:00 AM",
      "No smoking",
      "Pets allowed",
      "Romantic packages available"
    ],
    isPetFriendly: true,
    features: [
      "🏡 Luxury Suite",
      "🏊 Pool Access",
      "🛏️ Premium Bedding",
      "🚿 Spa Bathroom",
      "📺 Home Theater",
      "🍾 Champagne Service"
    ],
    images: [
      "/uploads/1762166037387-143012980.jpg",
      "/uploads/1762166037415-444664570.jpg",
      "/uploads/1762166335662-541401848.jpg"
    ],
    status: "available"
  },
  {
    title: "Rachawadee",
    rating: "4.8",
    price: "₹6,300/night",
    description: "Rachawadee combines traditional elegance with modern sophistication. This spacious room features handpicked furnishings and offers a truly authentic Malnad experience.",
    includes: [
      "Complimentary breakfast",
      "Free WiFi",
      "Air conditioning",
      "Traditional decor",
      "Garden view",
      "Cultural tours"
    ],
    policy: [
      "Check-in: 2:00 PM",
      "Check-out: 11:00 AM",
      "No smoking",
      "Pets allowed",
      "Cultural experience"
    ],
    features: [
      "🏡 Traditional Elegance",
      "🎨 Handcrafted Decor",
      "🛏️ Antique Furniture",
      "🚿 Classic Bathroom",
      "📺 Smart TV",
      "📚 Library Access"
    ],
    images: [
      "/uploads/1762166335686-525517284.jpg",
      "/uploads/1762166335710-893069495.jpg",
      "/uploads/1762166335748-354900863.jpg"
    ],
    status: "available"
  }
];

const seedRooms = async () => {
  try {
    // Check if MONGO_URI is set
    if (!process.env.MONGO_URI) {
      console.error("❌ Error: MONGO_URI is not set in .env file");
      process.exit(1);
    }

    // Connect to MongoDB
    console.log("🔄 Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Check if rooms already exist
    const existingRooms = await Room.find();
    if (existingRooms.length > 0) {
      console.log(`\n⚠️  Found ${existingRooms.length} existing rooms in database.`);
      console.log("   To add sample rooms, you can:");
      console.log("   1. Delete existing rooms via admin panel");
      console.log("   2. Or modify this script to force insert");
      console.log("\n   Existing rooms:");
      existingRooms.forEach((room, index) => {
        console.log(`      ${index + 1}. ${room.title} - ${room.price}`);
      });
      process.exit(0);
    }

    // Insert sample rooms
    const insertedRooms = await Room.insertMany(sampleRooms);
    console.log(`✅ Successfully added ${insertedRooms.length} sample rooms!`);

    console.log("\n📋 Added Rooms:");
    insertedRooms.forEach((room, index) => {
      console.log(`   ${index + 1}. ${room.title} - ${room.price}`);
    });

    console.log("\n🎉 Sample rooms seeded successfully!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Error seeding rooms:", err.message);
    if (err.code === 11000) {
      console.error("   Duplicate room title found. Some rooms may already exist.");
    }
    process.exit(1);
  }
};

seedRooms();

