import fs from "fs";
import path from "path";
import Room from "../models/Room.js";
import Booking from "../models/Booking.js";

/**
 * Create Room (with or without images)
 * POST /api/rooms
 */
export const createRoom = async (req, res) => {
  try {
    const {
      title,
      rating,
      price,
      description,
      includes,
      policy,
      features,
      status,
      isPetFriendly,
    } = req.body;

    // If images uploaded
    const imagePaths = req.files ? req.files.map(f => `/uploads/${f.filename}`) : [];

    const room = new Room({
      title,
      rating,
      price,
      description,
      includes: includes ? JSON.parse(includes) : [],
      policy: policy ? JSON.parse(policy) : [],
      features: features ? JSON.parse(features) : [],
      images: imagePaths,
      status: status || "available",
      isPetFriendly: isPetFriendly === 'true' || isPetFriendly === true,
    });

    await room.save();
    res.status(201).json({ message: "Room created successfully", room });
  } catch (err) {
    console.error("Error creating room:", err);
    res.status(500).json({ message: "Server error" });
  }
};

//get all rooms
export const getAllRooms = async (req, res) => {
  try {
    const rooms = await Room.find(); // fetch all rooms regardless of status
    res.json(rooms);
  } catch (err) {
    console.error("Error fetching rooms:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * Get Available Rooms (for frontend)
 * GET /api/rooms
 */
export const getAvailableRooms = async (req, res) => {
  try {
    // Check for bookings that are active RIGHT NOW
    const now = new Date();

    // Find bookings where checkin <= now < checkout
    // This covers rooms that are currently occupied
    const activeBookings = await Booking.find({
      status: { $in: ["confirmed", "pending"] },
      checkin: { $lte: now },
      checkout: { $gt: now },
    });

    const unavailableRoomIds = new Set();
    activeBookings.forEach((booking) => {
      // Handle both data structures (some legacy bookings might use 'rooms')
      const roomsList = booking.selectedRooms || booking.rooms || [];
      roomsList.forEach((r) => {
        if (r.roomId) unavailableRoomIds.add(String(r.roomId));
      });
    });

    const rooms = await Room.find();

    // Add isSoldOut flag if room is currently booked
    const roomsWithStatus = rooms.map(room => {
      const isSoldOut = unavailableRoomIds.has(String(room._id)) || room.status === "unavailable";
      return {
        ...room.toObject(),
        isSoldOut,
        // If it's sold out today, it's not available for immediate walk-in
        isAvailable: !isSoldOut
      };
    });

    // Sort: Available first
    const sortedRooms = roomsWithStatus.sort((a, b) => {
      if (a.isSoldOut === b.isSoldOut) return 0;
      return a.isSoldOut ? 1 : -1;
    });

    res.json(sortedRooms);
  } catch (err) {
    console.error("Error fetching rooms:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * Get Room by ID
 */
export const getRoomById = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: "Room not found" });
    res.json(room);
  } catch (err) {
    console.error("Error fetching room:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * Check room availability for given dates and guest requirements
 * GET /api/rooms/availability?checkin=2025-01-10&checkout=2025-01-12&adults=2&rooms=1
 */
export const checkAvailability = async (req, res) => {
  try {
    const { checkin, checkout, adults = 1, rooms: roomsRequested, numRooms } = req.query;
    // Support both 'rooms' and 'numRooms' parameter names
    const roomsCount = Math.max(1, Number(roomsRequested || numRooms || 1));

    if (!checkin || !checkout) {
      return res.status(400).json({ message: "checkin and checkout are required" });
    }

    const checkinDate = new Date(checkin);
    const checkoutDate = new Date(checkout);
    if (isNaN(checkinDate) || isNaN(checkoutDate) || checkoutDate <= checkinDate) {
      return res.status(400).json({ message: "Invalid date range" });
    }

    // Fetch confirmed/pending bookings that overlap the requested dates
    const overlappingBookings = await Booking.find({
      status: { $in: ["confirmed", "pending"] },
      checkin: { $lt: checkoutDate },
      checkout: { $gt: checkinDate },
    });

    const unavailableRoomIds = new Set();
    overlappingBookings.forEach((booking) => {
      (booking.selectedRooms || booking.rooms || []).forEach((r) => {
        if (r.roomId) unavailableRoomIds.add(String(r.roomId));
      });
    });

    // Fetch all rooms
    const allRooms = await Room.find();

    // Capacity filter: required per-room capacity
    const adultsRequiredPerRoom = Math.ceil(Number(adults) / roomsCount);

    // Mark all rooms with availability status - DO NOT HIDE ANY ROOMS
    const roomsWithStatus = allRooms.map((room) => {
      const isSoldOut = unavailableRoomIds.has(String(room._id)) || room.status === "unavailable";
      const meetsCapacity = (room.capacity || 2) >= adultsRequiredPerRoom;
      const isAvailable = !isSoldOut && meetsCapacity;

      return {
        ...room.toObject(),
        isSoldOut,
        isAvailable,
        availabilityStatus: isSoldOut ? 'sold_out' : (isAvailable ? 'available' : 'capacity_insufficient')
      };
    });

    // Return ALL rooms with status, sorted: available first, then sold out
    const sortedRooms = roomsWithStatus.sort((a, b) => {
      if (a.isAvailable && !b.isAvailable) return -1;
      if (!a.isAvailable && b.isAvailable) return 1;
      if (!a.isSoldOut && b.isSoldOut) return -1;
      if (a.isSoldOut && !b.isSoldOut) return 1;
      return 0;
    });

    res.json(sortedRooms);
  } catch (err) {
    console.error("Error checking availability:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * Update Room
 */
export const updateRoom = async (req, res) => {
  try {
    console.log("🧾 Received Body:", req.body);
    console.log("🖼 Received Files:", req.files);

    const {
      title,
      price,
      description,
      includes,
      policy,
      features,
      status,
      oldImages,
      removeImages, // array of image URLs to delete
      isPetFriendly,
    } = req.body;

    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: "Room not found" });

    // ✅ Parse arrays if sent as strings
    const updateData = {
      title,
      price,
      description,
      includes: includes ? JSON.parse(includes) : [],
      policy: policy ? JSON.parse(policy) : [],
      features: features ? JSON.parse(features) : [],
      status,
      isPetFriendly: isPetFriendly === 'true' || isPetFriendly === true,
    };

    // ✅ Handle image removal
    let updatedImages = room.images || [];
    if (removeImages) {
      const toRemove = JSON.parse(removeImages);
      updatedImages = updatedImages.filter((img) => !toRemove.includes(img));

      // Delete from uploads folder
      toRemove.forEach((imgPath) => {
        const filePath = path.join("uploads", path.basename(imgPath));
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      });
    }

    // ✅ Add new uploaded images
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map((f) => `/uploads/${f.filename}`);
      updatedImages = [...updatedImages, ...newImages];
    }

    updateData.images = updatedImages;

    const updatedRoom = await Room.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    });

    res.json({
      message: "✅ Room updated successfully",
      room: updatedRoom,
    });
  } catch (err) {
    console.error("❌ Error updating room:", err);
    res.status(500).json({ message: "Server error" });
  }
};



/**
 * Update Room Status (available/unavailable)
 * PUT /api/rooms/:id/status
 */
export const updateRoomStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["available", "unavailable"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const room = await Room.findByIdAndUpdate(id, { status }, { new: true });

    if (!room) return res.status(404).json({ message: "Room not found" });

    res.status(200).json({
      message: `Room status updated to "${status}" successfully`,
      room,
    });
  } catch (err) {
    console.error("Error updating room status:", err);
    res.status(500).json({ message: "Server error" });
  }
};


export const deleteRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: "Room not found" });

    // Delete images
    room.images.forEach((imgPath) => {
      const filePath = path.join("uploads", path.basename(imgPath));
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    });

    await Room.findByIdAndDelete(req.params.id);

    res.json({ message: "Room deleted successfully", id: req.params.id });
  } catch (err) {
    console.error("Error deleting room:", err);
    res.status(500).json({ message: "Server error" });
  }
};