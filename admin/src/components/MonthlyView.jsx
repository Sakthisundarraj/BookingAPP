import React, { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  Star,
  Sparkles,
  X,
  User,
  Phone,
  Mail,
  DollarSign,
  Clock,
} from "lucide-react";

const apiUrl = import.meta.env.VITE_API_URL;

const MonthlyView = () => {
  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [showRoomTimeline, setShowRoomTimeline] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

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

  // Get calendar days for current month
  const getCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];

    // Add empty cells for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  };

  // Get bookings for a specific date
  const getBookingsForDate = (date) => {
    if (!date) return [];
    const dateStr = date.toISOString().split("T")[0];
    return bookings.filter((booking) => {
      const checkin = new Date(booking.checkin).toISOString().split("T")[0];
      const checkout = new Date(booking.checkout).toISOString().split("T")[0];
      return checkin <= dateStr && checkout > dateStr;
    });
  };

  // Navigate months
  const previousMonth = () => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() - 1);
    setCurrentMonth(newDate);
  };

  const nextMonth = () => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() + 1);
    setCurrentMonth(newDate);
  };

  const goToToday = () => {
    setCurrentMonth(new Date());
  };

  // Format month/year
  const formatMonthYear = (date) => {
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
    return `${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  // Get booking style
  const getBookingStyle = (booking) => {
    const source = booking.source || (booking.userId ? "Online" : "Host");
    if (source === "Online") {
      return "bg-blue-500 border-blue-600";
    }
    return "bg-green-500 border-green-600";
  };

  // Handle date click
  const handleDateClick = (date) => {
    if (!date) return;
    setSelectedDate(date);
    setShowRoomTimeline(true);
  };

  // Get room timeline for selected date
  const getRoomTimeline = () => {
    if (!selectedDate) return [];

    const dateStr = selectedDate.toISOString().split("T")[0];
    return rooms.map((room) => {
      const booking = bookings.find((b) => {
        const checkin = new Date(b.checkin).toISOString().split("T")[0];
        const checkout = new Date(b.checkout).toISOString().split("T")[0];
        const matchesRoom =
          b.roomName === room.title ||
          b.selectedRooms?.some((sr) => sr.roomName === room.title);
        return checkin <= dateStr && checkout > dateStr && matchesRoom;
      });

      return {
        room,
        booking,
      };
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-600 border-t-transparent"></div>
      </div>
    );
  }

  const calendarDays = getCalendarDays();
  const monthName = formatMonthYear(currentMonth);
  const today = new Date();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Monthly View – High-Level Availability</h1>
          <p className="text-gray-600 mt-1">Click any date to see room-specific booking timeline</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={goToToday}
            className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50"
          >
            Today
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={previousMonth}
              className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={nextMonth}
              className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {/* Calendar Header */}
        <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white p-4">
          <h2 className="text-2xl font-bold">{monthName}</h2>
        </div>

        {/* Day Names */}
        <div className="grid grid-cols-7 bg-gray-50 border-b border-gray-200">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div key={day} className="p-3 text-center text-sm font-semibold text-gray-700">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7">
          {calendarDays.map((date, idx) => {
            const isToday =
              date &&
              date.toDateString() === today.toDateString();
            const dateBookings = date ? getBookingsForDate(date) : [];
            const bookingCount = dateBookings.length;

            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: idx * 0.01 }}
                onClick={() => handleDateClick(date)}
                className={`min-h-[100px] p-2 border-r border-b border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors ${
                  !date ? "bg-gray-50" : ""
                } ${isToday ? "bg-green-50 border-green-300" : ""}`}
              >
                {date && (
                  <>
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className={`text-sm font-semibold ${
                          isToday ? "text-green-600" : "text-gray-900"
                        }`}
                      >
                        {date.getDate()}
                      </span>
                      {bookingCount > 0 && (
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                          {bookingCount}
                        </span>
                      )}
                    </div>

                    {/* Booking Indicators */}
                    <div className="space-y-1">
                      {dateBookings.slice(0, 2).map((booking, bIdx) => (
                        <div
                          key={booking._id || bIdx}
                          className={`${getBookingStyle(booking)} rounded px-2 py-1 text-xs text-white truncate flex items-center gap-1`}
                        >
                          {booking.source === "Online" ? (
                            <Sparkles className="w-3 h-3" />
                          ) : (
                            <Star className="w-3 h-3" />
                          )}
                          <span className="truncate">{booking.name}</span>
                        </div>
                      ))}
                      {dateBookings.length > 2 && (
                        <div className="text-xs text-gray-500 px-2">
                          +{dateBookings.length - 2} more
                        </div>
                      )}
                    </div>
                  </>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-6 bg-white rounded-xl border border-gray-200 shadow-sm p-4">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-blue-500 rounded"></div>
          <span className="text-sm text-gray-700">Online Bookings</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-500 rounded"></div>
          <span className="text-sm text-gray-700">Host Bookings</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-200 rounded border-2 border-gray-300"></div>
          <span className="text-sm text-gray-700">Empty</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-500 rounded"></div>
          <span className="text-sm text-gray-700">Maintenance / Block</span>
        </div>
      </div>

      {/* Room Timeline Modal */}
      <AnimatePresence>
        {showRoomTimeline && selectedDate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowRoomTimeline(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[80vh] overflow-hidden flex flex-col"
            >
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white p-6 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Room Booking Timeline</h2>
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
                  onClick={() => setShowRoomTimeline(false)}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Timeline Content */}
              <div className="flex-1 overflow-y-auto p-6">
                <div className="space-y-4">
                  {getRoomTimeline().map((item, idx) => (
                    <div
                      key={item.room._id || idx}
                      className="border border-gray-200 rounded-lg p-4 hover:border-green-300 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold text-gray-900 text-lg">{item.room.title}</h3>
                        {item.booking ? (
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              item.booking.source === "Online"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-green-100 text-green-700"
                            }`}
                          >
                            {item.booking.source === "Online" ? "☆ Online" : "⭐ Host"}
                          </span>
                        ) : (
                          <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
                            Available
                          </span>
                        )}
                      </div>

                      {item.booking ? (
                        <div className="space-y-3">
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <User className="w-4 h-4" />
                              <span className="font-medium">{item.booking.name}</span>
                            </div>
                            {item.booking.phone && (
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Phone className="w-4 h-4" />
                                <span>{item.booking.phone}</span>
                              </div>
                            )}
                            {item.booking.email && (
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Mail className="w-4 h-4" />
                                <span>{item.booking.email}</span>
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-sm">
                            <div className="flex items-center gap-2 text-gray-600">
                              <Calendar className="w-4 h-4" />
                              <span>
                                {new Date(item.booking.checkin).toLocaleDateString()} -{" "}
                                {new Date(item.booking.checkout).toLocaleDateString()}
                              </span>
                            </div>
                            {item.booking.totalAmount && (
                              <div className="flex items-center gap-2 text-gray-600">
                                <DollarSign className="w-4 h-4" />
                                <span>₹{item.booking.totalAmount}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500">No booking for this date</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MonthlyView;
