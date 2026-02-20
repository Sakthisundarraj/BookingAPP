import React, { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  SlidersHorizontal,
  Bell,
  MoreHorizontal,
  Clock,
  ChevronUp,
  ChevronDown,
  X,
  User,
  Phone,
  Mail,
  Calendar as CalendarIcon,
  Home,
  DollarSign,
} from "lucide-react";

const apiUrl = import.meta.env.VITE_API_URL;
const Calendar = () => {
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState("");
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showRooms, setShowRooms] = useState(false);
  const [showYearSelector, setShowYearSelector] = useState(false);
  const [showAllRequests, setShowAllRequests] = useState(false);
  const [showAllMessages, setShowAllMessages] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [showBookingDetails, setShowBookingDetails] = useState(false);
  const [selectedBookingDetails, setSelectedBookingDetails] = useState([]);

  const [admin, setAdmin] = useState({ name: "", avatar: "" });
  // Fetch data from backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        const adminRes = await axios.get(`${apiUrl}/api/abookings`);
        const userRes = await axios.get(`${apiUrl}/api/bookings`);
        const combinedBookings = [...adminRes.data, ...userRes.data];
        setBookings(combinedBookings);

        const roomRes = await axios.get(`${apiUrl}/api/rooms`);
        setRooms(roomRes.data);

        // Default select first room if none selected
        if (roomRes.data.length > 0 && !selectedRoom) {
          setSelectedRoom(roomRes.data[0].title);
        }
      } catch (err) {
        console.error("Error fetching data:", err);
      }
    };
    fetchData();
  }, []);


  // admin info
  useEffect(() => {
    const storedAdmin = localStorage.getItem("admin"); // key depends on what you stored
    if (storedAdmin) {
      setAdmin(JSON.parse(storedAdmin));
    }
  }, []);
  // Get bookings for selected date
  const getBookingsForDate = (day) => {
    if (!day) return [];
    const date = new Date(selectedYear, selectedMonth, day);
    return bookings.filter((b) => {
      const checkin = new Date(b.checkin);
      const checkout = new Date(b.checkout);
      const dateStr = date.toISOString().split("T")[0];
      const checkinStr = checkin.toISOString().split("T")[0];
      const checkoutStr = checkout.toISOString().split("T")[0];
      const matchesRoom = !selectedRoom || b.roomName === selectedRoom ||
        b.selectedRooms?.some(sr => sr.roomName === selectedRoom);
      return checkinStr <= dateStr && checkoutStr > dateStr && matchesRoom;
    });
  };

  // Handle date click
  const handleDateClick = (day) => {
    if (!day) return;
    const bookingsForDate = getBookingsForDate(day);
    if (bookingsForDate.length > 0) {
      setSelectedDate(new Date(selectedYear, selectedMonth, day));
      setSelectedBookingDetails(bookingsForDate);
      setShowBookingDetails(true);
    }
  };

  // Generate year options (current year ± 2 years)
  const getYearOptions = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = currentYear - 2; i <= currentYear + 2; i++) {
      years.push(i);
    }
    return years;
  };

  // Calendar logic
  const firstDay = new Date(selectedYear, selectedMonth, 1).getDay();
  const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
  const daysArray = Array.from({ length: firstDay + daysInMonth }, (_, i) =>
    i < firstDay ? null : i - firstDay + 1
  );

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
  // 🟢 Generate all days for confirmed bookings (filtered by selected month/year/room)
  const getBookingDays = (booking) => {
    const start = new Date(booking.checkin);
    const end = new Date(booking.checkout);
    const days = [];
    for (let d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
      if (d.getMonth() === selectedMonth && d.getFullYear() === selectedYear) {
        const matchesRoom = !selectedRoom || booking.roomName === selectedRoom ||
          booking.selectedRooms?.some(sr => sr.roomName === selectedRoom);
        if (matchesRoom) {
          days.push({
            ...booking,
            day: new Date(d),
          });
        }
      }
    }
    return days;
  };

  // Flatten all confirmed bookings into individual days
  const propertyDays = bookings
    .filter((b) => b.status === "confirmed" || b.status === "pending")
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


  return (
    <div className="w-full min-h-screen bg-gray-50 transition-all duration-300 p-4 md:p-6">
      <div className="flex flex-col lg:flex-row justify-center items-start gap-10">
        {/* LEFT SIDE: Calendar */}
        <div className="w-full">
          {/* Search + Notification */}
          <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
            <div className="flex items-center bg-white border rounded-full px-4 py-2 w-full max-w-md shadow-sm">
              <Search className="text-gray-400 w-4 h-4 mr-2" />
              <input
                type="text"
                placeholder="Search Here"
                className="w-full focus:outline-none text-gray-700 text-sm"
              />
            </div>
            <div className="flex items-center gap-3">
              <button className="bg-white border rounded-full p-2 hover:bg-gray-100 shadow-sm">
                <SlidersHorizontal className="w-5 h-5 text-gray-700" />
              </button>
              <button className="bg-green-900 text-white rounded-lg p-2 shadow-md hover:bg-green-800">
                <Bell className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Calendar Container */}
          <div className="bg-green-900 text-white rounded-[30px] p-4 shadow-lg">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between mb-4 gap-3">
              <h1 className="text-3xl font-bold">Calendar</h1>
              <div className="relative">
                <button
                  onClick={() => setShowYearSelector(!showYearSelector)}
                  className="bg-green-800 px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 hover:bg-green-700"
                >
                  {selectedYear}
                  <ChevronDown className={`w-4 h-4 transition-transform ${showYearSelector ? "rotate-180" : ""}`} />
                </button>
                {showYearSelector && (
                  <div className="absolute z-10 bg-white text-green-900 mt-2 rounded-lg shadow-lg w-32 max-h-64 overflow-y-auto right-0">
                    {getYearOptions().map((year) => (
                      <div
                        key={year}
                        onClick={() => {
                          setSelectedYear(year);
                          setShowYearSelector(false);
                        }}
                        className={`px-4 py-2 cursor-pointer hover:bg-green-100 ${selectedYear === year ? "font-semibold bg-green-100" : ""}`}
                      >
                        {year}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Room & Month Selector */}
            <div className="flex flex-wrap items-center gap-6 mb-6">
              {/* Room Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowRooms(!showRooms)}
                  className="bg-green-800 px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2"
                >
                  {selectedRoom || "Select Room"}
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${showRooms ? "rotate-180" : ""
                      }`}
                  />
                </button>

                {showRooms && (
                  <div className="absolute z-10 bg-white text-green-900 mt-2 rounded-lg shadow-lg w-44 max-h-64 overflow-y-auto">
                    {rooms.map((room) => (
                      <div
                        key={room._id}
                        onClick={() => {
                          setSelectedRoom(room.title);
                          setShowRooms(false);
                        }}
                        className={`px-4 py-2 cursor-pointer hover:bg-green-100 ${selectedRoom === room.title ? "font-semibold" : ""
                          }`}
                      >
                        {room.title}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Month Switcher */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setSelectedMonth(selectedMonth === 0 ? 11 : selectedMonth - 1)
                  }
                  className="bg-green-800 rounded-full p-1 hover:bg-green-700"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <span className="font-semibold text-lg">
                  {months[selectedMonth]}
                </span>
                <button
                  onClick={() =>
                    setSelectedMonth(selectedMonth === 11 ? 0 : selectedMonth + 1)
                  }
                  className="bg-green-800 rounded-full p-1 hover:bg-green-700"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-2 text-center">
              {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map((d) => (
                <div key={d} className="text-xs opacity-80 mb-1">
                  {d}
                </div>
              ))}

              {daysArray.map((day, i) =>
                day ? (
                  <div
                    key={i}
                    onClick={() => handleDateClick(day)}
                    className={`border border-green-600 rounded-lg p-2 h-16 flex flex-col items-center justify-center text-sm hover:bg-green-800 transition relative cursor-pointer ${getBookingsForDate(day).length > 0 ? "bg-green-800/50" : ""
                      }`}
                  >
                    <p className="font-medium">{day}</p>
                    {getBookingsForDate(day).length > 0 && (
                      <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-yellow-400"></span>
                    )}
                  </div>
                ) : (
                  <div key={i}></div>
                )
              )}
            </div>
          </div>
        </div>

        {/* 🧱 Right Sidebar Section - Property On Hold Only */}


      </div>

      {/* Booking Details Modal */}
      <AnimatePresence>
        {showBookingDetails && selectedDate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowBookingDetails(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col"
            >
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white p-6 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Booking Details</h2>
                  <p className="text-green-100 mt-1">
                    {selectedDate.toLocaleDateString("en-US", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
                <button
                  onClick={() => setShowBookingDetails(false)}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Booking List */}
              <div className="flex-1 overflow-y-auto p-6">
                <div className="space-y-4">
                  {selectedBookingDetails.length === 0 ? (
                    <p className="text-center text-gray-500 py-8">No bookings for this date</p>
                  ) : (
                    selectedBookingDetails.map((booking, idx) => (
                      <div
                        key={booking._id || idx}
                        className="border border-gray-200 rounded-lg p-4 hover:border-green-300 transition-colors"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-semibold text-gray-900 text-lg">{booking.name}</h3>
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-medium ${booking.source === "Online" || booking.userId
                                  ? "bg-blue-100 text-blue-700"
                                  : "bg-green-100 text-green-700"
                                  }`}
                              >
                                {booking.source === "Online" || booking.userId ? "☆ Online" : "⭐ Host"}
                              </span>
                            </div>
                            <div className="space-y-2 text-sm text-gray-600">
                              <div className="flex items-center gap-2">
                                <Home className="w-4 h-4" />
                                <span className="font-medium">{booking.roomName || "N/A"}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <CalendarIcon className="w-4 h-4" />
                                <span>
                                  {new Date(booking.checkin).toLocaleDateString()} -{" "}
                                  {new Date(booking.checkout).toLocaleDateString()}
                                </span>
                              </div>
                              {booking.phone && (
                                <div className="flex items-center gap-2">
                                  <Phone className="w-4 h-4" />
                                  <span>{booking.phone}</span>
                                </div>
                              )}
                              {booking.email && (
                                <div className="flex items-center gap-2">
                                  <Mail className="w-4 h-4" />
                                  <span>{booking.email}</span>
                                </div>
                              )}
                              {booking.totalAmount && (
                                <div className="flex items-center gap-2">
                                  <DollarSign className="w-4 h-4" />
                                  <span className="font-semibold">₹{booking.totalAmount}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Calendar;
