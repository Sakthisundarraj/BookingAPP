import React, { useState, useEffect } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  GripVertical,
  Star,
  Sparkles,
  DollarSign,
} from "lucide-react";

const apiUrl = import.meta.env.VITE_API_URL;

const WeeklyView = () => {
  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [draggedBooking, setDraggedBooking] = useState(null);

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

  // Get start and end of week
  const getWeekDates = () => {
    const start = new Date(currentWeek);
    const day = start.getDay();
    const diff = start.getDate() - day + (day === 0 ? -6 : 1); // Adjust to Monday
    start.setDate(diff);
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);

    const dates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      dates.push(date);
    }

    return { start, end, dates };
  };

  const { start, end, dates } = getWeekDates();

  // Calculate occupancy percentage
  const calculateOccupancy = () => {
    const totalRoomDays = rooms.length * 7;
    let bookedDays = 0;

    bookings.forEach((booking) => {
      const checkin = new Date(booking.checkin);
      const checkout = new Date(booking.checkout);

      dates.forEach((date) => {
        if (checkin <= date && checkout > date) {
          bookedDays++;
        }
      });
    });

    return Math.round((bookedDays / totalRoomDays) * 100);
  };

  // Get bookings for a specific date and room
  const getBookingForDateAndRoom = (date, roomTitle) => {
    const dateStr = date.toISOString().split("T")[0];
    return bookings.find((booking) => {
      const checkin = new Date(booking.checkin).toISOString().split("T")[0];
      const checkout = new Date(booking.checkout).toISOString().split("T")[0];
      const matchesRoom =
        booking.roomName === roomTitle ||
        booking.selectedRooms?.some((sr) => sr.roomName === roomTitle);
      return checkin <= dateStr && checkout > dateStr && matchesRoom;
    });
  };

  // Navigate weeks
  const previousWeek = () => {
    const newDate = new Date(currentWeek);
    newDate.setDate(newDate.getDate() - 7);
    setCurrentWeek(newDate);
  };

  const nextWeek = () => {
    const newDate = new Date(currentWeek);
    newDate.setDate(newDate.getDate() + 7);
    setCurrentWeek(newDate);
  };

  const goToToday = () => {
    setCurrentWeek(new Date());
  };

  // Format date for display
  const formatDate = (date) => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return days[date.getDay()];
  };

  const formatDateNum = (date) => {
    return date.getDate();
  };

  const formatMonth = (date) => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return months[date.getMonth()];
  };

  // Get booking style based on source
  const getBookingStyle = (booking) => {
    const source = booking.source || (booking.userId ? "Online" : "Host");
    if (source === "Online") {
      return "bg-blue-500 border-blue-600 text-white";
    }
    return "bg-green-500 border-green-600 text-white";
  };

  // Calculate booking span
  const getBookingSpan = (booking, date) => {
    const checkin = new Date(booking.checkin);
    const checkout = new Date(booking.checkout);
    const dateStr = date.toISOString().split("T")[0];
    const checkinStr = checkin.toISOString().split("T")[0];
    const checkoutStr = checkout.toISOString().split("T")[0];

    if (checkinStr <= dateStr && checkoutStr > dateStr) {
      // Calculate how many days this booking spans in this week
      let startDay = 0;
      let endDay = 6;

      dates.forEach((d, idx) => {
        const dStr = d.toISOString().split("T")[0];
        if (checkinStr === dStr) startDay = idx;
        if (checkoutStr === dStr) endDay = idx;
      });

      return { startDay, endDay, span: endDay - startDay + 1 };
    }
    return null;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-600 border-t-transparent"></div>
      </div>
    );
  }

  const occupancy = calculateOccupancy();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Weekly View – Occupancy & Planning</h1>
          <p className="text-gray-600 mt-1">
            {formatMonth(start)} {start.getDate()} - {formatMonth(end)} {end.getDate()}, {start.getFullYear()}
          </p>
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
              onClick={previousWeek}
              className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={nextWeek}
              className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Occupancy Stats */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm opacity-90">Weekly Occupancy</p>
            <p className="text-4xl font-bold mt-2">{occupancy}%</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-400 rounded"></div>
              <span className="text-sm">Online Bookings</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-400 rounded"></div>
              <span className="text-sm">Host Bookings</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gray-300 rounded border-2 border-gray-400"></div>
              <span className="text-sm">Empty</span>
            </div>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="sticky left-0 z-10 bg-gray-50 px-4 py-3 text-left text-sm font-semibold text-gray-700 border-r border-gray-200 min-w-[180px]">
                  Room
                </th>
                {dates.map((date, idx) => (
                  <th
                    key={idx}
                    className={`px-3 py-3 text-center text-sm font-semibold text-gray-700 border-r border-gray-200 min-w-[120px] ${
                      date.toDateString() === new Date().toDateString() ? "bg-green-50" : ""
                    }`}
                  >
                    <div className="flex flex-col items-center">
                      <span className="text-xs text-gray-500">{formatDate(date)}</span>
                      <span className="text-lg font-bold">{formatDateNum(date)}</span>
                      <span className="text-xs text-gray-500">{formatMonth(date)}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rooms.map((room, roomIdx) => (
                <tr key={room._id || roomIdx} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="sticky left-0 z-10 bg-white px-4 py-3 font-semibold text-gray-900 border-r border-gray-200">
                    {room.title}
                  </td>
                  {dates.map((date, dateIdx) => {
                    const booking = getBookingForDateAndRoom(date, room.title);
                    const bookingSpan = booking ? getBookingSpan(booking, date) : null;
                    const isStartOfBooking = booking && bookingSpan && dateIdx === bookingSpan.startDay;
                    const isEndOfBooking = booking && bookingSpan && dateIdx === bookingSpan.endDay;

                    return (
                      <td
                        key={dateIdx}
                        className={`px-1 py-2 border-r border-gray-100 relative ${
                          date.toDateString() === new Date().toDateString() ? "bg-green-50/30" : ""
                        }`}
                      >
                        {booking && isStartOfBooking ? (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className={`${getBookingStyle(booking)} rounded-lg p-2 text-xs font-medium cursor-move hover:shadow-lg transition-shadow flex items-center justify-between group`}
                            draggable
                            onDragStart={(e) => {
                              setDraggedBooking({ booking, room, date });
                              e.dataTransfer.effectAllowed = "move";
                            }}
                          >
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1 mb-1">
                                <GripVertical className="w-3 h-3 opacity-50 group-hover:opacity-100" />
                                {booking.source === "Online" ? (
                                  <Sparkles className="w-3 h-3" />
                                ) : (
                                  <Star className="w-3 h-3" />
                                )}
                                <span className="font-semibold truncate">{booking.name}</span>
                              </div>
                              <div className="text-xs opacity-90 truncate">
                                {new Date(booking.checkin).toLocaleDateString()} -{" "}
                                {new Date(booking.checkout).toLocaleDateString()}
                              </div>
                              {booking.totalAmount && (
                                <div className="text-xs opacity-90 mt-1 flex items-center gap-1">
                                  <DollarSign className="w-3 h-3" />
                                  ₹{booking.totalAmount}
                                </div>
                              )}
                            </div>
                          </motion.div>
                        ) : booking && !isStartOfBooking ? (
                          <div className={`${getBookingStyle(booking)} rounded h-full min-h-[60px]`}></div>
                        ) : (
                          <div className="h-16 border-2 border-dashed border-gray-200 rounded hover:border-gray-300 transition-colors"></div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>Tip:</strong> Drag bookings to extend or move them. Click on a booking to view details.
        </p>
      </div>
    </div>
  );
};

export default WeeklyView;
