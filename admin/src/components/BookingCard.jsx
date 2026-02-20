import React, { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  SlidersHorizontal,
  Bell,
  MoreHorizontal,
  Clock,
  X,
  Plus,
  Calendar,
} from "lucide-react";
const apiUrl = import.meta.env.VITE_API_URL;

const BookingCard = () => {
  const [bookings, setBookings] = useState([]);
  const [showCancelModal, setShowCancelModal] = useState(false);

  const [showAllRequests, setShowAllRequests] = useState(false);
  const [showAllMessages, setShowAllMessages] = useState(false);
  // ADD THIS
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showGuestModal, setShowGuestModal] = useState(false);
  const [editFormData, setEditFormData] = useState({}); // New state for editing

  const [admin, setAdmin] = useState({ name: "", avatar: "" });



  const [rooms, setRooms] = useState([]); // 🟢 store room list
  const [showModal, setShowModal] = useState(false); // 🟢 Modal toggle state
  const [formData, setFormData] = useState({
    roomName: "",
    name: "",
    email: "",
    phone: "",
    checkin: "",
    checkout: "",
    adults: "",
    kids: "",
    pets: "",
    specialRequest: "",
  });

  useEffect(() => {
    const fetchBookingsAndRooms = async () => {
      try {
        // ✅ Fetch admin bookings
        const adminRes = await axios.get(`${apiUrl}/api/abookings`);

        // ✅ Fetch regular bookings
        const userRes = await axios.get(`${apiUrl}/api/bookings`);

        // ✅ Combine both bookings
        const combinedBookings = [...adminRes.data, ...userRes.data];
        setBookings(combinedBookings);

        // ✅ Fetch rooms
        const roomRes = await axios.get(`${apiUrl}/api/rooms`);
        setRooms(roomRes.data);
      } catch (err) {
        console.error("Error fetching data:", err);
      }
    };

    fetchBookingsAndRooms();
  }, []);

  // admin info
  useEffect(() => {
    const storedAdmin = localStorage.getItem("admin"); // key depends on what you stored
    if (storedAdmin) {
      setAdmin(JSON.parse(storedAdmin));
    }
  }, []);


  // 🧩 Handle Form Input
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };


  // 🧩 Handle Form Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // 1️⃣ Create booking
      const res = await axios.post(`${apiUrl}/api/abookings`, formData);

      // 2️⃣ Update room status to unavailable
      const selectedRoom = rooms.find(room => room.title === formData.roomName);
      if (selectedRoom) {
        await axios.put(`${apiUrl}/api/rooms/${selectedRoom._id}/status`, {
          status: "unavailable",
        });

        // ✅ Update local room state so UI updates instantly
        setRooms(prev =>
          prev.map(room =>
            room._id === selectedRoom._id ? { ...room, status: "unavailable" } : room
          )
        );
      }

      // 3️⃣ Add booking to state so UI updates
      setBookings(prev => [res.data, ...prev]);

      setShowModal(false);
      setFormData({
        roomName: "",
        name: "",
        email: "",
        phone: "",
        checkin: "",
        checkout: "",
        adults: "",
        kids: "",
        pets: "",
        specialRequest: "",
      });

      alert("✅ Booking Created Successfully!");
    } catch (err) {
      console.error("Error creating booking:", err);
      alert("❌ Failed to create booking. Please try again.");
    }
  };


  //for cancel booking
  const handleDeleteBooking = async (bookingId, roomName) => {
    // ✅ Ask user for confirmation first
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this booking? This action cannot be undone."
    );

    if (!confirmDelete) {
      // User clicked Cancel
      return;
    }

    try {
      // ✅ Try deleting from admin bookings
      try {
        await axios.delete(`${apiUrl}/api/abookings/${bookingId}`);
      } catch (err) {
        // ignore if not found in admin bookings
      }

      // ✅ Try deleting from user bookings
      try {
        await axios.delete(`${apiUrl}/api/bookings/${bookingId}`);
      } catch (err) {
        // ignore if not found in user bookings
      }

      // ✅ Remove booking from frontend state
      setBookings(prev => prev.filter(b => b._id !== bookingId));

      // ✅ Update room status to available
      const deletedRoom = rooms.find(room => room.title === roomName);
      if (deletedRoom) {
        await axios.put(`${apiUrl}/api/rooms/${deletedRoom._id}/status`, {
          status: "available",
        });

        setRooms(prev =>
          prev.map(room =>
            room._id === deletedRoom._id ? { ...room, status: "available" } : room
          )
        );
      }

      alert("✅ Booking deleted successfully!");
    } catch (err) {
      console.error("Error deleting booking:", err);
      alert("❌ Failed to delete booking. Please try again.");
    }
  };




  // 🟢 Generate all days for confirmed bookings
  const getBookingDays = (booking) => {
    const start = new Date(booking.checkin);
    const end = new Date(booking.checkout);
    const days = [];
    for (let d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
      days.push({
        ...booking,
        day: new Date(d),
      });
    }
    return days;
  };

  // Flatten all confirmed bookings into individual days
  const propertyDays = bookings
    .filter((b) => b.status === "confirmed")
    .flatMap((b) => getBookingDays(b));

  const sortedPropertyDays = propertyDays.sort((a, b) => a.day - b.day);
  const displayPropertyDays = sortedPropertyDays;


  // Helper: Get "time ago" string
  const getTimeAgo = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;

    const minutes = Math.floor(diffMs / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
    if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    return `${days} day${days > 1 ? "s" : ""} ago`;
  };

  const handleGuestClick = (booking) => {
    setSelectedBooking(booking);
    setEditFormData({
      ...booking,
      checkin: booking.checkin ? new Date(booking.checkin).toISOString().split('T')[0] : "",
      checkout: booking.checkout ? new Date(booking.checkout).toISOString().split('T')[0] : "",
    });
    setShowGuestModal(true);
  };

  const handleEditChange = (e) => {
    setEditFormData({ ...editFormData, [e.target.name]: e.target.value });
  };

  const handleUpdateBooking = async () => {
    try {
      const res = await axios.put(`${apiUrl}/api/bookings/${selectedBooking._id}`, editFormData);

      // Update local state
      setBookings(prev => prev.map(b => b._id === selectedBooking._id ? { ...b, ...res.data.booking } : b));
      setSelectedBooking({ ...selectedBooking, ...res.data.booking });
      alert("Booking updated successfully!");
    } catch (err) {
      console.error("Update failed:", err);
      alert("Failed to update booking.");
    }
  };


  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 transition-all duration-300 p-4 md:p-6">
      {/* Main Content Area */}
      <div className="flex flex-col lg:flex-row justify-between items-start gap-6 md:gap-10">
        {/* Left Section */}
        <div className="w-full">
          {/* Search + Notification */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between mb-6 gap-3"
          >
            <div className="flex items-center bg-white border-2 border-gray-200 rounded-full px-4 py-3 w-full max-w-md shadow-md hover:shadow-lg transition-shadow focus-within:border-green-500 focus-within:ring-2 focus-within:ring-green-100">
              <Search className="text-gray-400 w-5 h-5 mr-3" />
              <input
                type="text"
                placeholder="Search bookings..."
                className="w-full focus:outline-none text-gray-700 text-sm"
              />
            </div>

            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-white border-2 border-gray-200 rounded-full p-3 hover:bg-gray-50 shadow-md hover:shadow-lg transition-all"
              >
                <SlidersHorizontal className="w-5 h-5 text-gray-700" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-full p-3 shadow-lg hover:shadow-xl transition-all relative"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </motion.button>
            </div>
          </motion.div>

          {/* Booking List Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-green-700 to-emerald-700 text-white rounded-3xl p-6 shadow-2xl border border-green-600"
          >
            <div className="flex flex-wrap items-center justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold mb-1">Bookings</h1>
                <p className="text-green-100 text-sm">Manage all your reservations</p>
              </div>
              <div className="flex gap-3 mt-3 md:mt-0">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-white text-green-700 px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl hover:bg-gray-50 transition-all flex items-center gap-2"
                  onClick={() => setShowModal(true)}
                >
                  <Plus className="w-5 h-5" />
                  Create Booking
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-green-800/80 backdrop-blur-sm px-6 py-3 rounded-xl font-semibold hover:bg-green-800 transition-all shadow-lg border border-green-600"
                  onClick={() => setShowCancelModal(true)}
                >
                  Cancel Booking
                </motion.button>
              </div>
            </div>

            <div className="space-y-3">
              {bookings.map((booking, index) => (
                <motion.div
                  key={booking._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.02, x: 5 }}
                  onClick={() => handleGuestClick(booking)}
                  className="border-2 border-green-400/50 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between hover:bg-green-800/80 hover:border-green-300 transition-all cursor-pointer shadow-md hover:shadow-xl backdrop-blur-sm bg-white/5"
                >
                  <div>
                    <p className="text-xs opacity-80 mb-1">
                      Booking Id{" "}
                      <span className="font-medium">
                        #{booking._id.slice(-6)}
                      </span>
                    </p>
                    <div className="flex flex-wrap items-center gap-3 mt-1">
                      <img
                        src={
                          booking.avatar
                            ? booking.avatar.startsWith("http")
                              ? booking.avatar
                              : `${apiUrl}${booking.avatar}`
                            : booking.images && booking.images.length > 0
                              ? `${apiUrl}${booking.images[0]}`
                              : "https://i.pravatar.cc/150?img=1"
                        }
                        alt={booking.name}
                        className="w-8 h-8 rounded-full object-cover border border-white"
                      />
                      <p className="font-semibold">{booking.name}</p>
                      <span className="opacity-80">|</span>
                      <p>
                        {booking.selectedRooms && booking.selectedRooms.length > 0
                          ? booking.selectedRooms.map((r) => r.roomName).join(", ")
                          : booking.roomName || booking.roomNames || "N/A"}
                      </p>

                      <span className="opacity-80">|</span>
                      <p className="text-sm opacity-90">
                        {new Date(booking.checkin).toLocaleDateString()} -{" "}
                        {new Date(booking.checkout).toLocaleDateString()}
                      </p>
                      <span className="opacity-80">|</span>
                      <p className="font-semibold">
                        {booking.adults + booking.kids}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Right Sidebar Section */}

      </div>

      {/* 🟢 Create Booking Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 relative shadow-xl">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-gray-600 hover:text-red-600"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold mb-4 text-green-900 text-center">
              Create New Booking
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Room Name
                </label>
                <select
                  name="roomName"
                  value={formData.roomName}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-600"
                >
                  <option value="">Select Room</option>
                  {rooms.map((room) => (
                    <option key={room._id} value={room.title} disabled={room.status === "unavailable"}>
                      {room.title} {room.status === "unavailable" ? "(Unavailable)" : ""}
                    </option>
                  ))}
                </select>


              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Guest Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-600"
                    placeholder="Full Name"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Phone
                  </label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-600"
                    placeholder="Phone Number"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Check-In
                  </label>
                  <input
                    type="datetime-local"
                    name="checkin"
                    value={formData.checkin}
                    onChange={handleChange}
                    min={new Date().toISOString().slice(0, 16)}
                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-600"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Check-Out
                  </label>
                  <input
                    type="datetime-local"
                    name="checkout"
                    value={formData.checkout}
                    onChange={handleChange}
                    min={formData.checkin || new Date().toISOString().slice(0, 16)}
                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Adults
                  </label>
                  <input
                    type="number"
                    name="adults"
                    value={formData.adults}
                    onChange={handleChange}
                    min="0"
                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-600"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Kids
                  </label>
                  <input
                    type="number"
                    name="kids"
                    value={formData.kids}
                    onChange={handleChange}
                    min="0"
                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-600"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Pets
                  </label>
                  <input
                    type="number"
                    name="pets"
                    value={formData.pets}
                    onChange={handleChange}
                    min="0"
                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-600"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">
                  Special Request
                </label>
                <textarea
                  name="specialRequest"
                  value={formData.specialRequest}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-600"
                  placeholder="Enter any special requests"
                ></textarea>
              </div>

              <div className="text-center">
                <button
                  type="submit"
                  className="bg-green-900 text-white px-6 py-2 rounded-full font-medium hover:bg-green-800 transition"
                >
                  Submit Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {/* 🟢 Cancel Booking Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-full max-w-2xl p-6 relative shadow-xl">
            <button
              onClick={() => setShowCancelModal(false)}
              className="absolute top-4 right-4 text-gray-600 hover:text-red-600"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold mb-4 text-green-900 text-center">
              Cancel Bookings
            </h2>

            <div className="space-y-4 max-h-[400px] overflow-y-auto">
              {bookings
                .filter((booking) => {
                  // Filter active bookings:
                  // 1. Not cancelled
                  // 2. Checkout is today or in future OR Checkin is in future
                  if (booking.status === "cancelled") return false;

                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  const checkout = new Date(booking.checkout);
                  // Keep if checkout is today or later
                  return checkout >= today;
                })
                .map((booking) => (
                  <div
                    key={booking._id}
                    className="flex justify-between items-center border rounded-lg p-3"
                  >
                    <div>
                      <p className="font-medium">{booking.name}</p>

                      <p className="text-sm opacity-80">
                        {booking.selectedRooms && booking.selectedRooms.length > 0
                          ? booking.selectedRooms.map((r) => r.roomName).join(", ")
                          : booking.roomName || booking.roomNames || "N/A"}
                      </p>
                      <p className="text-xs opacity-60">
                        {new Date(booking.checkin).toLocaleDateString()} -{" "}
                        {new Date(booking.checkout).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      className="bg-red-600 text-white px-3 py-1 rounded-lg hover:bg-red-700 transition"
                      onClick={() => handleDeleteBooking(booking._id, booking.roomName)}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              {bookings.length === 0 && <p className="text-gray-500 text-center">No bookings found</p>}
            </div>
          </div>
        </div>
      )}

      {/* booking details of all guest */}
      {showGuestModal && selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-40 z-50 flex items-center justify-center p-4">

          {/* SCROLLABLE CONTAINER */}
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-8 relative">

            <h2 className="text-2xl font-bold text-green-900 mb-6 text-center">
              Guest Verification
            </h2>

            {/* GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <div>
                <label className="text-gray-600 text-sm">Booking ID</label>
                <input
                  value={selectedBooking._id || "N/A"}
                  className="w-full p-3 bg-gray-100 rounded-lg border text-gray-500"
                  readOnly
                />
              </div>

              <div>
                <label className="text-gray-600 text-sm">Guest Name</label>
                <input
                  name="name"
                  value={editFormData.name || ""}
                  onChange={handleEditChange}
                  className="w-full p-3 bg-white rounded-lg border focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="text-gray-600 text-sm">Email</label>
                <input
                  name="email"
                  value={editFormData.email || ""}
                  onChange={handleEditChange}
                  className="w-full p-3 bg-white rounded-lg border focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="text-gray-600 text-sm">Phone</label>
                <input
                  name="phone"
                  value={editFormData.phone || ""}
                  onChange={handleEditChange}
                  className="w-full p-3 bg-white rounded-lg border focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="text-gray-600 text-sm">Room Name</label>
                <input
                  name="roomName"
                  value={editFormData.roomName || editFormData.roomNames || ""}
                  onChange={handleEditChange}
                  className="w-full p-3 bg-white rounded-lg border focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="text-gray-600 text-sm">Status</label>
                <select
                  name="status"
                  value={editFormData.status || "confirmed"}
                  onChange={handleEditChange}
                  className="w-full p-3 bg-white rounded-lg border focus:ring-2 focus:ring-green-500 capitalize"
                >
                  <option value="confirmed">Confirmed</option>
                  <option value="pending">Pending</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="checked-in">Checked In</option>
                  <option value="checked-out">Checked Out</option>
                </select>
              </div>

              <div>
                <label className="text-gray-600 text-sm">Check-in</label>
                <input
                  type="date"
                  name="checkin"
                  value={editFormData.checkin || ""}
                  onChange={handleEditChange}
                  className="w-full p-3 bg-white rounded-lg border focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="text-gray-600 text-sm">Check-out</label>
                <input
                  type="date"
                  name="checkout"
                  value={editFormData.checkout || ""}
                  onChange={handleEditChange}
                  className="w-full p-3 bg-white rounded-lg border focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="text-gray-600 text-sm">Adults</label>
                <input
                  type="number"
                  name="adults"
                  value={editFormData.adults ?? ""}
                  onChange={handleEditChange}
                  className="w-full p-3 bg-white rounded-lg border focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="text-gray-600 text-sm">Kids</label>
                <input
                  type="number"
                  name="kids"
                  value={editFormData.kids ?? 0}
                  onChange={handleEditChange}
                  className="w-full p-3 bg-white rounded-lg border focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="text-gray-600 text-sm">Pets</label>
                <input
                  type="number"
                  name="pets"
                  value={editFormData.pets ?? 0}
                  onChange={handleEditChange}
                  className="w-full p-3 bg-white rounded-lg border focus:ring-2 focus:ring-green-500"
                />
              </div>

              {/* PAYMENT SECTION */}
              {(editFormData.totalAmount !== undefined || true) && (
                <>
                  <div>
                    <label className="text-gray-600 text-sm">Total Amount</label>
                    <input
                      type="number"
                      name="totalAmount"
                      value={editFormData.totalAmount ?? 0}
                      onChange={handleEditChange}
                      className="w-full p-3 bg-white rounded-lg border focus:ring-2 focus:ring-green-500"
                    />
                  </div>

                  <div>
                    <label className="text-gray-600 text-sm">Advance Paid</label>
                    <input
                      type="number"
                      name="advanceAmount"
                      value={editFormData.advanceAmount ?? 0}
                      onChange={handleEditChange}
                      className="w-full p-3 bg-white rounded-lg border focus:ring-2 focus:ring-green-500"
                    />
                  </div>

                  <div>
                    <label className="text-gray-600 text-sm">Remaining Amount</label>
                    <input
                      value={(editFormData.totalAmount || 0) - (editFormData.advanceAmount || 0)}
                      className="w-full p-3 bg-gray-100 rounded-lg border text-gray-500"
                      readOnly
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="text-gray-600 text-sm">Special Request</label>
                    <textarea
                      name="specialRequest"
                      value={editFormData.specialRequest || ""}
                      onChange={handleEditChange}
                      className="w-full p-3 bg-white rounded-lg border focus:ring-2 focus:ring-green-500 h-20"
                    ></textarea>
                  </div>
                </>
              )}

            </div>

            <div className="mt-6 flex flex-col items-center gap-4">
              <div className="flex gap-4">
                <button
                  onClick={handleUpdateBooking}
                  className="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition"
                >
                  Update Details
                </button>
                <button
                  onClick={() => window.open(`${apiUrl}/api/bookings/invoice/${selectedBooking._id}`, '_blank')}
                  className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition"
                >
                  Generate Invoice
                </button>
              </div>
              <div className="flex justify-center w-full">
                <button
                  onClick={() => setShowGuestModal(false)}
                  className="px-6 py-3 bg-green-800 text-white rounded-xl hover:bg-green-900 transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div >
  );
};

export default BookingCard;
