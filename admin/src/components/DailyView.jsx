import React, { useState, useEffect } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import {
  Plus,
  CheckCircle2,
  XCircle,
  AlertCircle,
  DollarSign,
  Sparkles,
  Calendar,
  Clock,
  User,
  Home,
  WashingMachine,
  CreditCard,
  Printer,
} from "lucide-react";

const apiUrl = import.meta.env.VITE_API_URL;

const DailyView = () => {
  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    fetchData();
  }, [selectedDate]);

  const fetchData = async () => {
    try {
      const [adminRes, userRes, roomRes] = await Promise.all([
        axios.get(`${apiUrl}/api/abookings`),
        axios.get(`${apiUrl}/api/bookings`),
        axios.get(`${apiUrl}/api/rooms`),
      ]);

      const combinedBookings = [...adminRes.data, ...userRes.data];
      setBookings(combinedBookings);
      setRooms(roomRes.data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching data:", err);
      setLoading(false);
    }
  };

  // Get today's date in YYYY-MM-DD format
  const today = new Date().toISOString().split("T")[0];
  const todayDate = new Date(today);

  // Filter bookings for today (excluding cancelled)
  const getTodayBookings = () => {
    return bookings.filter((booking) => {
      const checkin = new Date(booking.checkin).toISOString().split("T")[0];
      const checkout = new Date(booking.checkout).toISOString().split("T")[0];
      return (checkin === today || checkout === today) && booking.status !== 'cancelled';
    });
  };

  const todayBookings = getTodayBookings();

  // Calculate stats
  const stats = {
    occupancy: `${bookings.filter((b) => {
      const checkin = new Date(b.checkin);
      const checkout = new Date(b.checkout);
      return checkin <= todayDate && checkout > todayDate && b.status !== 'cancelled';
    }).length}/${rooms.length}`,
    checkins: todayBookings.filter((b) => {
      const checkin = new Date(b.checkin).toISOString().split("T")[0];
      return checkin === today;
    }).length,
    checkouts: todayBookings.filter((b) => {
      const checkout = new Date(b.checkout).toISOString().split("T")[0];
      return checkout === today;
    }).length,
    pendingPayments: bookings.filter((b) => b.status === "pending" && b.paymentStatus !== "paid").length,
    cleaningRequired: rooms.filter((r) => {
      // Find bookings that ended today
      const endedToday = bookings.some((b) => {
        const checkout = new Date(b.checkout).toISOString().split("T")[0];
        return checkout === today && (b.roomName === r.title || b.selectedRooms?.some(sr => sr.roomName === r.title)) && b.status !== 'cancelled';
      });
      return endedToday;
    }).length,
  };

  // Get check-ins for today
  const getCheckIns = () => {
    return todayBookings
      .filter((b) => {
        const checkin = new Date(b.checkin).toISOString().split("T")[0];
        return checkin === today;
      })
      .map((booking) => {
        const checkinDate = new Date(booking.checkin);
        const checkoutDate = new Date(booking.checkout);
        const nights = Math.ceil((checkoutDate - checkinDate) / (1000 * 60 * 60 * 24));
        return {
          ...booking,
          nights,
          arrivalTime: booking.arrivalTime || "12PM",
          source: booking.source || (booking.userId ? "Online" : "Host"),
        };
      });
  };

  // Get check-outs for today
  const getCheckOuts = () => {
    return todayBookings
      .filter((b) => {
        const checkout = new Date(b.checkout).toISOString().split("T")[0];
        return checkout === today;
      })
      .map((booking) => {
        const balance = booking.totalAmount - (booking.paidAmount || 0);
        return {
          ...booking,
          balance,
          source: booking.source || (booking.userId ? "Online" : "Host"),
        };
      });
  };

  // Get room statuses
  const getRoomStatuses = () => {
    return rooms.map((room) => {
      const activeBooking = bookings.find((b) => {
        const checkin = new Date(b.checkin);
        const checkout = new Date(b.checkout);
        const isActive = checkin <= todayDate && checkout > todayDate;
        const matchesRoom = b.roomName === room.title ||
          b.selectedRooms?.some(sr => sr.roomName === room.title);
        return isActive && matchesRoom && b.status !== 'cancelled';
      });

      const checkinToday = bookings.find((b) => {
        const checkin = new Date(b.checkin).toISOString().split("T")[0];
        return checkin === today && (b.roomName === room.title ||
          b.selectedRooms?.some(sr => sr.roomName === room.title)) && b.status !== 'cancelled';
      });

      const checkoutToday = bookings.find((b) => {
        const checkout = new Date(b.checkout).toISOString().split("T")[0];
        return checkout === today && (b.roomName === room.title ||
          b.selectedRooms?.some(sr => sr.roomName === room.title)) && b.status !== 'cancelled';
      });

      let status = "available";
      let statusText = "Available";
      let icon = <Home className="w-4 h-4" />;
      let color = "bg-gray-100 border-gray-300";

      if (room.status === "unavailable" || room.status === "maintenance") {
        status = "blocked";
        statusText = "Blocked";
        icon = <XCircle className="w-4 h-4 text-red-600" />;
        color = "bg-red-50 border-red-300";
      } else if (activeBooking) {
        status = "occupied";
        statusText = "Occupied";
        icon = <CheckCircle2 className="w-4 h-4 text-blue-600" />;
        color = "bg-blue-50 border-blue-300";
      } else if (checkinToday) {
        status = "checkin-pending";
        statusText = "Check-in pending";
        icon = <Clock className="w-4 h-4 text-yellow-600" />;
        color = "bg-yellow-50 border-yellow-300";
      } else if (checkoutToday) {
        status = "checkout-today";
        statusText = "Checkout today";
        icon = <AlertCircle className="w-4 h-4 text-orange-600" />;
        color = "bg-orange-50 border-orange-300";
      }

      return {
        ...room,
        status,
        statusText,
        icon,
        color,
        booking: activeBooking || checkinToday || checkoutToday,
      };
    });
  };

  const formatDate = (date) => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  // Handle Print Daily Sheet
  const handlePrintDailySheet = () => {
    window.print();
  };

  // Handle Add Booking - Navigate to booking page
  const handleAddBooking = () => {
    window.location.href = "/admin/booking";
  };

  // Handle Check-in
  const handleCheckIn = async (bookingId) => {
    try {
      await axios.put(`${apiUrl}/api/bookings/${bookingId}/checkin`, { status: "checked-in" });
      alert("Check-in confirmed!");
      fetchData();
    } catch (err) {
      console.error("Error checking in:", err);
      alert("Failed to confirm check-in");
    }
  };

  // Handle Check-out
  const handleCheckOut = async (bookingId) => {
    try {
      await axios.put(`${apiUrl}/api/bookings/${bookingId}/checkout`, { status: "checked-out" });
      alert("Check-out confirmed!");
      fetchData();
    } catch (err) {
      console.error("Error checking out:", err);
      alert("Failed to confirm check-out");
    }
  };

  // Handle Payment Update
  const handleUpdatePayment = async (bookingId) => {
    const amount = prompt("Enter payment amount:");
    if (amount && !isNaN(amount)) {
      try {
        await axios.put(`${apiUrl}/api/bookings/${bookingId}/payment`, { paidAmount: parseFloat(amount) });
        alert("Payment updated!");
        fetchData();
      } catch (err) {
        console.error("Error updating payment:", err);
        alert("Failed to update payment");
      }
    }
  };

  // Handle Mark Cleaned
  const handleMarkCleaned = async (roomId) => {
    try {
      await axios.put(`${apiUrl}/api/rooms/${roomId}/cleaned`);
      alert("Room marked as cleaned!");
      fetchData();
    } catch (err) {
      console.error("Error marking room as cleaned:", err);
      alert("Failed to mark room as cleaned");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-600 border-t-transparent"></div>
      </div>
    );
  }

  const checkIns = getCheckIns();
  const checkOuts = getCheckOuts();
  const roomStatuses = getRoomStatuses();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Daily View – Host Operations</h1>
          <p className="text-gray-600 mt-1">{formatDate(todayDate)}</p>
        </div>
        <div className="flex gap-3">

          <button
            onClick={handleAddBooking}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700"
          >
            <Plus className="w-4 h-4" />
            Add Booking
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Occupancy</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stats.occupancy} Rooms</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Home className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Check-ins</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stats.checkins}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Check-outs</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stats.checkouts}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <XCircle className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Payments</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stats.pendingPayments}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Cleaning Required</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stats.cleaningRequired}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <WashingMachine className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Check-ins Section */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">CHECK-INS</h2>
              <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                {checkIns.length}
              </span>
            </div>
            <div className="space-y-3">
              {checkIns.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">No check-ins today</p>
              ) : (
                checkIns.map((booking, idx) => (
                  <motion.div
                    key={booking._id || idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="p-3 rounded-lg border border-gray-200 hover:border-green-300 hover:bg-green-50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold text-gray-900">{booking.name}</p>
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-medium ${booking.source === "Online"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-green-100 text-green-700"
                              }`}
                          >
                            {booking.source === "Online" ? "☆" : "⭐"} {booking.source}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">{booking.roomName || "Room"}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {booking.nights}N
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            ARR {booking.arrivalTime}
                          </span>
                        </div>
                        <button
                          onClick={() => handleCheckIn(booking._id || booking.id)}
                          className="mt-2 px-3 py-1 bg-green-600 text-white text-xs rounded-lg hover:bg-green-700"
                        >
                          Confirm Check-in
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Check-outs Section */}
        <div className="lg:col-span-1" id="check-outs">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">CHECK-OUTS</h2>
              <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">
                {checkOuts.length}
              </span>
            </div>
            <div className="space-y-3">
              {checkOuts.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">No check-outs today</p>
              ) : (
                checkOuts.map((booking, idx) => (
                  <motion.div
                    key={booking._id || idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="p-3 rounded-lg border border-gray-200 hover:border-orange-300 hover:bg-orange-50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold text-gray-900">{booking.name}</p>
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-medium ${booking.source === "Online"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-green-100 text-green-700"
                              }`}
                          >
                            {booking.source === "Online" ? "☆" : "⭐"} {booking.source}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">{booking.roomName || "Room"}</p>
                        <p className="text-xs text-gray-500 mt-1">OUT by 11AM</p>
                        {booking.balance > 0 && (
                          <div className="mt-2 space-y-1">
                            <p className="text-xs font-medium text-orange-600">
                              Collect balance ₹{booking.balance}
                            </p>
                            <button
                              onClick={() => handleUpdatePayment(booking._id || booking.id)}
                              className="px-3 py-1 bg-orange-600 text-white text-xs rounded-lg hover:bg-orange-700"
                            >
                              Update Payment
                            </button>
                          </div>
                        )}
                        <button
                          onClick={() => handleCheckOut(booking._id || booking.id)}
                          className="mt-2 px-3 py-1 bg-orange-600 text-white text-xs rounded-lg hover:bg-orange-700"
                        >
                          Confirm Check-out
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Room Status Section */}
        <div className="lg:col-span-1" id="room-status">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">ROOM STATUS</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => window.location.href = "/admin/booking"}
                  className="px-3 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                >
                  Assign Room
                </button>
              </div>
            </div>
            <div className="space-y-2">
              {roomStatuses.map((room, idx) => (
                <motion.div
                  key={room._id || idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`p-3 rounded-lg border-2 ${room.color} flex items-center justify-between`}
                >
                  <div className="flex items-center gap-3">
                    {room.icon}
                    <div>
                      <p className="font-semibold text-gray-900">{room.title}</p>
                      <p className="text-xs text-gray-600">{room.statusText}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {room.booking && (
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-medium ${room.booking.source === "Online"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-green-100 text-green-700"
                          }`}
                      >
                        {room.booking.source === "Online" ? "☆" : "⭐"}
                      </span>
                    )}
                    {room.status === "checkout-today" && (
                      <button
                        onClick={() => handleMarkCleaned(room._id)}
                        className="px-2 py-1 text-xs font-medium bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200"
                      >
                        Mark Cleaned
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleAddBooking}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Booking
          </button>
          <button
            onClick={() => window.location.href = "/admin/booking"}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            <Home className="w-4 h-4" />
            Assign Room
          </button>
          <button
            onClick={() => document.getElementById('room-status')?.scrollIntoView({ behavior: 'smooth' })}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            <WashingMachine className="w-4 h-4" />
            Mark Cleaned
          </button>
          <button
            onClick={() => document.getElementById('check-outs')?.scrollIntoView({ behavior: 'smooth' })}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            <CreditCard className="w-4 h-4" />
            Update Payment
          </button>
        </div>
      </div>
    </div>
  );
};

export default DailyView;
