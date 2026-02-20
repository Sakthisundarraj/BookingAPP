import express from "express";
import { createBooking, getBookings, getBookingById, deleteBooking, getMyBookings, cancelBooking, rescheduleBooking, generateInvoice, updateBooking } from "../controllers/bookingController.js";

const router = express.Router();

// Create new booking
router.post("/", createBooking);

// Get all bookings (Admin)
router.get("/", getBookings);

// Get my bookings (User)
router.post("/my-bookings", getMyBookings);

// Generate Invoice (Must be before /:id to avoid conflict)
router.get("/invoice/:id", generateInvoice);

// Update Booking (Admin)
router.put("/:id", updateBooking);

// Get booking by ID
router.get("/:id", getBookingById);

// Cancel booking
router.post("/cancel/:id", cancelBooking);

// Reschedule booking
router.post("/reschedule/:id", rescheduleBooking);

//to delete the booking by id
router.delete("/:id", deleteBooking);

export default router;
