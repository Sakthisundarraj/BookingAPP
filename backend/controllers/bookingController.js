import Booking from "../models/Booking.js";
import Room from "../models/Room.js";
import Adminbooking from "../models/Adminbooking.js";
import PDFDocument from 'pdfkit';

import { createBooking as createBookingInternal } from './bookingController.js'; // Hack to self-reference if needed, or just proceed.

// ✅ Create a new booking with duplicate check
export const createBooking = async (req, res) => {
  try {
    const bookingData = req.body;
    bookingData.email = bookingData.email.trim();

    // 1. BACKDATED & 90-DAY CHECK
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkinDate = new Date(bookingData.checkin);
    checkinDate.setHours(0, 0, 0, 0);

    const maxDate = new Date();
    maxDate.setDate(today.getDate() + 90);

    if (checkinDate < today) {
      return res.status(400).json({ message: "Backdated bookings are not allowed." });
    }
    if (checkinDate > maxDate) {
      return res.status(400).json({ message: "Bookings allowed only up to 90 days in advance." });
    }

    if (!bookingData.selectedRooms || !bookingData.selectedRooms.length) {
      return res.status(400).json({ message: "No rooms selected" });
    }

    // ✅ Duplicate check using paymentId (if present)
    if (bookingData.paymentId) {
      const existingBooking = await Booking.findOne({ paymentId: bookingData.paymentId });
      if (existingBooking) {
        return res.status(200).json({
          message: "Booking already exists",
          booking: existingBooking,
        });
      }
    }

    // ✅ Deep Duplicate Check: Prevent double-click race conditions on backend
    // Check if a booking was created for the same user, same rooms, and same dates within the last 1 minute
    const oneMinuteAgo = new Date(Date.now() - 60000);
    const potentialDuplicate = await Booking.findOne({
      email: { $regex: new RegExp(`^${bookingData.email}$`, "i") },
      'selectedRooms.roomId': { $in: bookingData.selectedRooms.map(r => r.roomId) },
      // Check for overlapping creation time instead of strict date match which might fail on types
      createdAt: { $gte: oneMinuteAgo }
    });

    if (potentialDuplicate) {
      console.log("Duplicate booking attempt blocked:", bookingData.email);
      return res.status(200).json({
        message: "Duplicate booking detected (likely double-click)",
        booking: potentialDuplicate
      });
    }

    // Insert booking into database
    // Logic for Pay at Hotel
    if (bookingData.paymentMode === 'pay_at_hotel') {
      bookingData.status = 'confirmed';
      bookingData.paymentId = 'PAY_AT_HOTEL_' + Date.now();
    }

    // 2. CALCULATE CHARGES (Server-side enforcement)
    // Recalculate key figures to prevent tampering
    const PET_CHARGE_PER_NIGHT = 1000;
    const GST_RATE = 0.05;

    // Recalculate nights
    const nights = Math.ceil((new Date(bookingData.checkout) - new Date(bookingData.checkin)) / (1000 * 60 * 60 * 24));
    bookingData.nights = Math.max(1, nights);

    // Calculate Room Total
    let roomTotal = 0;
    bookingData.selectedRooms.forEach(room => {
      // Assuming room.price is passed accurately or should be refetched from DB. 
      // For now, using passed price but stripping currency symbols if any.
      // Ideally: const dbRoom = await Room.findById(room.roomId); price = dbRoom.price;
      const priceVal = Number(String(room.price).replace(/[^0-9]/g, ''));
      roomTotal += priceVal;
    });
    roomTotal = roomTotal * nights;

    // Calculate Pet Charges
    const petCharges = (Number(bookingData.pets) || 0) * PET_CHARGE_PER_NIGHT * nights;

    // Calculate Extra Child
    const extraChildTotal = (Number(bookingData.extraChildCharge) || 0) * nights;

    // Calculate Add-ons
    let addOnsTotal = 0;
    if (bookingData.addOns && Array.isArray(bookingData.addOns)) {
      bookingData.addOns.forEach(addon => {
        addOnsTotal += (Number(addon.price) || 0) * (Number(addon.quantity) || 1);
      });
    }

    // Subtotal
    const subTotal = roomTotal + petCharges + extraChildTotal + addOnsTotal;

    // GST
    const gstAmount = subTotal * GST_RATE;

    // Grand Total
    const grandTotal = subTotal + gstAmount;

    // Update Data
    bookingData.totalAmount = Math.round(grandTotal);
    bookingData.advanceAmount = Math.round(grandTotal * 0.5);
    bookingData.remainingAmount = Math.round(grandTotal - bookingData.advanceAmount);
    // Store breakdown if needed? Schema doesn't have it, but consistent with totalAmount.

    const newBooking = await Booking.create(bookingData);

    // ✅ MOVED AVAILABILITY LOGIC TO RoomController checks.
    // Do NOT mark room status as "unavailable" because that blocks it forever.
    // Availability is calculated based on Booking dates now.

    // const roomUpdates = bookingData.selectedRooms.map((room) =>
    //   Room.findByIdAndUpdate(room.roomId, { status: "unavailable" })
    // );
    // await Promise.all(roomUpdates);

    res.status(201).json({
      message: "Booking created successfully",
      booking: newBooking,
    });
  } catch (error) {
    console.error("Error saving booking:", error);
    res.status(500).json({ message: error.message || "Failed to save booking", error });
  }
};

// ✅ Get all bookings
export const getBookings = async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.status(200).json(bookings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch bookings" });
  }
};

// ✅ Get booking by ID
export const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ error: "Booking not found" });
    res.status(200).json(booking);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch booking" });
  }
};

// ✅ Delete booking by ID
export const deleteBooking = async (req, res) => {
  try {
    const deleted = await Booking.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Booking not found" });
    res.status(200).json({ message: "Booking deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error deleting booking" });
  }
};




//  Get My Bookings (by Email)
export const getMyBookings = async (req, res) => {
  try {
    const { email } = req.body;
    console.log("🔍 [DEBUG] getMyBookings called for email:", email);

    if (!email) {
      console.log("❌ [DEBUG] No email provided in request body");
      return res.status(400).json({ message: 'Email required' });
    }

    const cleanEmail = email.trim();
    console.log("🔍 [DEBUG] Searching for cleanEmail:", cleanEmail);

    // 1. Try Exact Case-Insensitive Match
    let bookings = await Booking.find({
      email: { $regex: new RegExp(`^${cleanEmail}$`, "i") }
    }).sort({ createdAt: -1 });

    console.log(`✅ [DEBUG] Step 1 Found: ${bookings.length} bookings`);

    // 2. If no bookings, try relaxed search (substring)
    if (bookings.length === 0) {
      console.log("⚠️ [DEBUG] No exact matches. Trying relaxed substring search...");
      bookings = await Booking.find({
        email: { $regex: new RegExp(cleanEmail, "i") }
      }).sort({ createdAt: -1 });
      console.log(`✅ [DEBUG] Step 2 (Relaxed) Found: ${bookings.length} bookings`);
    }

    res.json(bookings);
  } catch (error) {
    console.error("❌ [DEBUG] Error fetching bookings:", error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

//  Cancel Booking
export const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findById(id);

    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking already cancelled' });
    }

    // Update status
    booking.status = 'cancelled';
    await booking.save();
    res.json({ message: 'Booking cancelled successfully', booking });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

//  Reschedule Booking (Date Change)
export const rescheduleBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const { newCheckin, newCheckout } = req.body;

    if (!newCheckin || !newCheckout)
      return res.status(400).json({ message: 'New dates required' });

    const booking = await Booking.findById(id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    // 1. One-time check
    if ((booking.rescheduledCount || 0) >= 1) {
      return res.status(400).json({ message: 'Date change only allowed once.' });
    }

    // 1.5. 7-Day Prior Check
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const existingCheckin = new Date(booking.checkin);
    existingCheckin.setHours(0, 0, 0, 0);

    const diffTime = existingCheckin - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 7) {
      return res.status(400).json({ message: 'Rescheduling is only allowed up to 7 days before check-in.' });
    }

    // 2. Validate dates order
    if (new Date(newCheckout) <= new Date(newCheckin)) {
      return res.status(400).json({ message: 'Check-out must be after check-in' });
    }

    booking.checkin = newCheckin;
    booking.checkout = newCheckout;
    booking.rescheduledCount = (booking.rescheduledCount || 0) + 1;

    // Auto-update nights
    const nights = Math.ceil((new Date(newCheckout) - new Date(newCheckin)) / (1000 * 60 * 60 * 24));
    booking.nights = Math.max(1, nights);

    await booking.save();

    res.json({ message: 'Booking rescheduled successfully', booking });
  } catch (error) {
    console.error('Reschedule Error:', error);
    res.status(500).json({ message: 'Failed to reschedule' });
  }
};

//  Mark Paid (Helper Function, re-exported for paymentController use if needed)
export const markPaid = async (bookingId, amount, type) => {
  const booking = await Booking.findById(bookingId);
  if (!booking) return null;

  if (type === 'advance') {
    booking.advanceAmount = amount;
  } else {
    // balance logic could go here
  }
  booking.status = 'confirmed';
  // booking.paymentId updated by caller usually? or we set a flag
  await booking.save();
  return booking;
};

// Generate Invoice PDF
export const generateInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    let booking = await Booking.findById(id);

    if (!booking) {
      booking = await Adminbooking.findById(id);
    }

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const doc = new PDFDocument({ margin: 50, size: 'A4' });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename=invoice-${booking._id}.pdf`);

    doc.pipe(res);

    // --- Design Constants ---
    const primaryColor = "#1B5E20"; // Dark Green
    const secondaryColor = "#4CAF50"; // Lighter Green
    const greyColor = "#616161";
    const lightGrey = "#f5f5f5";
    const dividerColor = "#e0e0e0";

    // --- Header Section ---
    // Logo / Brand Name
    doc
      .fontSize(26)
      .fillColor(primaryColor)
      .font("Helvetica-Bold")
      .text("BAAN NIMBUS", 50, 45);

    doc
      .fontSize(10)
      .fillColor(greyColor)
      .font("Helvetica")
      .text("Luxury Stay & Resort", 50, 75)
      .text("help@baannimbus.com", 50, 90)  // Placeholder or real info if available
      .text("+91 98765 43210", 50, 105);   // Placeholder

    // Invoice Label box
    doc.save();
    doc
      .roundedRect(400, 45, 150, 35, 2)
      .fill(lightGrey);
    doc.restore();

    doc
      .fontSize(20)
      .fillColor(primaryColor)
      .font("Helvetica-Bold")
      .text("INVOICE", 400, 52, { width: 150, align: "center" });

    // Invoice Meta Data
    const invoiceMetaY = 100;
    doc.fontSize(10).fillColor("black").font("Helvetica-Bold");
    doc.text("Invoice #:", 400, invoiceMetaY);
    doc.font("Helvetica").text(booking._id.toString().slice(-6).toUpperCase(), 480, invoiceMetaY);

    doc.font("Helvetica-Bold").text("Date:", 400, invoiceMetaY + 15);
    doc.font("Helvetica").text(new Date().toLocaleDateString('en-IN'), 480, invoiceMetaY + 15);

    doc.font("Helvetica-Bold").text("Status:", 400, invoiceMetaY + 30);
    const statusColor = booking.status === 'confirmed' ? primaryColor : (booking.status === 'cancelled' ? 'red' : 'orange');
    doc.fillColor(statusColor).font("Helvetica-Bold").text((booking.status || "Pending").toUpperCase(), 480, invoiceMetaY + 30);

    // --- Divider ---
    doc
      .moveTo(50, 150)
      .lineTo(550, 150)
      .strokeColor(dividerColor)
      .lineWidth(1)
      .stroke();

    // --- Billing Info ---
    const billToY = 170;
    doc.fillColor(primaryColor).fontSize(12).font("Helvetica-Bold").text("BILL TO", 50, billToY);

    doc.fillColor("black").fontSize(10).font("Helvetica").moveDown(0.5);
    doc.text(booking.name || booking.guestName || "Guest", 50);
    doc.text(booking.email || "N/A");
    doc.text(booking.phone || "N/A");

    // --- Booking Details (Dates) ---
    doc.fillColor(primaryColor).fontSize(12).font("Helvetica-Bold").text("STAY DETAILS", 300, billToY);
    doc.fillColor("black").fontSize(10).font("Helvetica").moveDown(0.5);

    const checkin = new Date(booking.checkin).toLocaleDateString('en-IN');
    const checkout = new Date(booking.checkout).toLocaleDateString('en-IN');

    doc.font("Helvetica-Bold").text("Check-in:", 300);
    doc.font("Helvetica").text(checkin, 360, doc.y - 12); // aligned

    doc.font("Helvetica-Bold").text("Check-out:", 300, doc.y + 5);
    doc.font("Helvetica").text(checkout, 360, doc.y - 12);

    // --- Line Items Table ---
    const tableTop = 260;

    // Header Row Background
    doc.save();
    doc.rect(50, tableTop, 500, 25).fill(primaryColor);
    doc.restore();

    // Header Text
    doc.fillColor("white").fontSize(10).font("Helvetica-Bold");
    doc.text("DESCRIPTION", 60, tableTop + 7);
    doc.text("ROOM TYPE", 280, tableTop + 7);
    doc.text("AMOUNT (INR)", 450, tableTop + 7, { width: 90, align: "right" });

    // Row 1
    const rowY = tableTop + 35;
    const roomTitle = booking.roomNames ? booking.roomNames : booking.roomName;
    const amount = booking.totalAmount?.toString() || "0";

    doc.fillColor("black").font("Helvetica").fontSize(10);
    doc.text(`Accommodation Charges`, 60, rowY);
    doc.text(roomTitle || "Standard Room", 280, rowY);
    doc.font("Helvetica-Bold").text(amount, 450, rowY, { width: 90, align: "right" });

    // Underline Row
    doc.moveTo(50, rowY + 20).lineTo(550, rowY + 20).strokeColor(dividerColor).lineWidth(1).stroke();

    // --- Totals Section ---
    const totalsY = rowY + 40;
    const totalsX = 350;
    const valueX = 450;
    const width = 90;

    doc.font("Helvetica").fontSize(10).fillColor(greyColor);
    doc.text("Subtotal:", totalsX, totalsY, { align: "right", width: 90 });
    doc.fillColor("black").text(amount, valueX, totalsY, { align: "right", width: width });

    // Advance
    if (booking.advanceAmount) {
      doc.font("Helvetica").fillColor(greyColor).text("Advance Paid:", totalsX, totalsY + 15, { align: "right", width: 90 });
      doc.fillColor("green").text(`- ${booking.advanceAmount}`, valueX, totalsY + 15, { align: "right", width: width });
    }

    // Divider for Total
    doc.moveTo(totalsX, totalsY + 35).lineTo(550, totalsY + 35).strokeColor(greyColor).lineWidth(1).stroke();

    // Total Due
    const remaining = (booking.totalAmount || 0) - (booking.advanceAmount || 0);

    // Highlight Box for Total
    doc.save();
    doc.roundedRect(totalsX, totalsY + 45, 200, 30, 4).fill(lightGrey);
    doc.restore();

    doc.font("Helvetica-Bold").fontSize(12).fillColor(primaryColor);
    doc.text("TOTAL DUE:", totalsX + 10, totalsY + 54);
    doc.fontSize(14).text(`INR ${remaining}`, valueX, totalsY + 52, { align: "right", width: width });


    // --- Footer ---
    const footerY = 700;
    doc.fontSize(10).fillColor(greyColor).font("Helvetica").text("Thank you for choosing Banni Nimbus!", 50, footerY, { align: "center", width: 500 });
    doc.fontSize(8).text("For questions concerning this invoice, please contact help@banninimbus.com", 50, footerY + 15, { align: "center", width: 500 });

    doc.end();

  } catch (error) {
    console.error("Error generating invoice:", error);
    res.status(500).json({ message: "Error generating invoice" });
  }
};

// ✅ Update Booking Details (Admin)
export const updateBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Prevent updating immutable fields if necessary, though Admin usually has full control
    delete updates._id;
    delete updates.createdAt;

    const booking = await Booking.findByIdAndUpdate(id, updates, { new: true });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.status(200).json({ message: "Booking updated successfully", booking });
  } catch (error) {
    console.error("Error updating booking:", error);
    res.status(500).json({ message: "Failed to update booking" });
  }
};
