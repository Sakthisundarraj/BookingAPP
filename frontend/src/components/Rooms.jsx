import React, { useState, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
const apiUrl = import.meta.env.VITE_API_URL;
const Rooms = () => {
  const location = useLocation();
  const navigate = useNavigate();




  const formData = location.state || {
    room: "",
    checkin: "",
    checkout: "",
    adults: "02",
    kids: "02",
    pets: "01",
    roomsRequested: "01",
    status: "",
  };

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [soldOut, setSoldOut] = useState(false);
  const [checkin, setCheckin] = useState(formData.checkin || "");
  const [checkout, setCheckout] = useState(formData.checkout || "");
  const [adults, setAdults] = useState(formData.adults || "02");
  const [roomsRequested, setRoomsRequested] = useState(
    formData.roomsRequested || "01"
  );
  const [hasFiltered, setHasFiltered] = useState(false); // Track if user has clicked "Check Availability"

  // ✅ store multiple selected rooms
  const [selectedRooms, setSelectedRooms] = useState([]);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const baseUrl = apiUrl || "http://localhost:5000";
        let url = `${baseUrl}/api/rooms`;
        const params = {};

        // If search params exist, use availability endpoint
        if (formData.checkin && formData.checkout) {
          url = `${apiUrl}/api/rooms/availability`;
          params.checkin = formData.checkin;
          params.checkout = formData.checkout;
          params.adults = formData.adults || 1;
          params.rooms = 1;
        }

        const res = await axios.get(url, { params });
        setRooms(res.data || []);
      } catch (error) {
        console.error("Error fetching rooms:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchRooms();
  }, []); // Only run on mount

  const handleSearch = async () => {
    // Validate dates
    if (!checkin || !checkout) {
      alert("Please select both check-in and check-out dates");
      return;
    }

    const today = new Date().toISOString().split("T")[0];
    if (checkin < today) {
      alert("Check-in date cannot be in the past");
      return;
    }

    if (checkout <= checkin) {
      alert("Check-out date must be after check-in date");
      return;
    }

    setLoading(true);
    setSoldOut(false);
    setHasFiltered(true); // Mark that filter has been applied
    try {
      const baseUrl = apiUrl || "http://localhost:5000";
      const url = `${baseUrl}/api/rooms/availability`;
      const res = await axios.get(url, {
        params: {
          checkin,
          checkout,
          adults: adults.replace(/\D/g, "") || 2,
          numRooms: roomsRequested.replace(/\D/g, "") || 1,
        },
      });
      // API now returns all rooms with isSoldOut flag
      const data = Array.isArray(res.data) ? res.data : [];
      // Check if any rooms are available (not all sold out)
      const hasAvailableRooms = data.some(room => room.isAvailable);
      setRooms(data); // SHOW ALL ROOMS with sold out status
      setSoldOut(!hasAvailableRooms && data.length > 0);
    } catch (err) {
      console.error("Error fetching rooms:", err);
      // Ensure rooms is always an array even on error
      setRooms([]);
      setSoldOut(true);
    } finally {
      setLoading(false);
    }
  };


  // ✅ Calculate totals dynamically
  const totals = useMemo(() => {
    const safeSelectedRooms = Array.isArray(selectedRooms) ? selectedRooms : [];
    const totalAdults = safeSelectedRooms.reduce((sum, r) => sum + (r.adults || 0), 0);
    const totalKids = safeSelectedRooms.reduce((sum, r) => sum + (r.kids || 0), 0);
    const totalPets = safeSelectedRooms.reduce((sum, r) => sum + (r.pets || 0), 0);
    const roomNames = safeSelectedRooms.map((r) => r.roomName || "").filter(Boolean).join(", ");
    return { totalAdults, totalKids, totalPets, roomNames };
  }, [selectedRooms]);

  return (
    <section className="min-h-screen px-4 md:px-20 py-8 md:py-12 font-sans text-gray-800 bg-gradient-to-b from-gray-50 to-white">
      <motion.h1
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-4xl md:text-5xl font-bold mb-12 text-center bg-gradient-to-r from-green-700 to-emerald-600 bg-clip-text text-transparent"
      >
        Our Rooms
      </motion.h1>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-4 md:p-6 mb-6 flex flex-wrap items-end gap-3 md:gap-4">
        <div className="flex flex-col">
          <label className="text-sm font-medium text-gray-600 mb-1">Check-in</label>
          <input
            type="date"
            value={checkin}
            onChange={(e) => setCheckin(e.target.value)}
            min={new Date().toISOString().split("T")[0]}
            className="border border-gray-300 rounded-lg px-3 py-2"
          />
        </div>
        <div className="flex flex-col">
          <label className="text-sm font-medium text-gray-600 mb-1">Check-out</label>
          <input
            type="date"
            value={checkout}
            onChange={(e) => setCheckout(e.target.value)}
            min={checkin || new Date().toISOString().split("T")[0]}
            className="border border-gray-300 rounded-lg px-3 py-2"
          />
        </div>
        <div className="flex flex-col">
          <label className="text-sm font-medium text-gray-600 mb-1">Adults</label>
          <input
            type="number"
            min="1"
            value={adults}
            onChange={(e) => setAdults(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 w-24"
          />
        </div>
        <div className="flex flex-col">
          <label className="text-sm font-medium text-gray-600 mb-1">Rooms</label>
          <input
            type="number"
            min="1"
            value={roomsRequested}
            onChange={(e) => setRoomsRequested(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 w-24"
          />
        </div>
        <button
          onClick={handleSearch}
          className="bg-green-700 text-white px-5 py-2 rounded-lg font-semibold hover:bg-green-800 transition"
        >
          Check Availability
        </button>
      </div>

      {/* TOP BAR HIDDEN - NAVIGATES IMMEDIATELY */}
      {/* <AnimatePresence>
        {selectedRooms.length > 0 && (
           ...
        )}
      </AnimatePresence> */}

      {/* Room list */}
      {loading ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center text-gray-500 py-20"
        >
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-green-600 border-t-transparent"></div>
          <p className="mt-4">Loading rooms...</p>
        </motion.div>
      ) : (
        <>
          {/* Show message if all rooms are sold out, but still display rooms */}
          {soldOut && rooms.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 text-center"
            >
              <p className="text-yellow-800 font-medium">
                ⚠️ All rooms are sold out for the selected dates. Please adjust dates or guest count.
              </p>
            </motion.div>
          )}

          {/* Always display rooms if they exist */}
          {rooms.length > 0 ? (
            <div className="space-y-8">
              {Array.isArray(rooms) && rooms.map((room, index) => (
                <RoomCard
                  key={room._id || index}
                  {...room}
                  index={index}
                  formData={formData}
                  selectedRooms={selectedRooms}
                  setSelectedRooms={setSelectedRooms}
                  isSoldOut={hasFiltered ? (room.isSoldOut || false) : false}
                  isAvailable={hasFiltered ? (room.isAvailable !== false) : true}
                />
              ))}
            </div>
          ) : (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-gray-500 py-20 text-lg"
            >
              No rooms found in the database. Please contact the administrator or seed rooms using: <code className="bg-gray-100 px-2 py-1 rounded">node backend/seedRooms.js</code>
              <br /><span className="text-sm opacity-50 mt-2 block">API: {apiUrl}</span>
            </motion.p>
          )}
        </>
      )}
    </section>
  );
};

// ✅ RoomCard component
const RoomCard = ({
  _id,
  images = [],
  title,
  rating,
  price,
  description,
  includes = [],
  policy = [],
  features = [],
  index,
  formData,
  selectedRooms,
  setSelectedRooms,
  isSoldOut = false,
  isAvailable = true,
  isPetFriendly = false, // Destructure isPetFriendly
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showGuestSelector, setShowGuestSelector] = useState(false);
  const navigate = useNavigate();

  const [guests, setGuests] = useState({
    adults: parseInt(formData.adults) || 2,
    kids: parseInt(formData.kids) || 0,
    pets: isPetFriendly ? (parseInt(formData.pets) || 0) : 0,
  });

  const isSelected = selectedRooms.some((r) => r.roomId === _id);


  useEffect(() => {
    if (images.length > 1) {
      const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % images.length);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [images.length]);

  const updateGuest = (type, delta) => {
    setGuests((prev) => ({
      ...prev,
      [type]: Math.max(0, Math.min(2, prev[type] + delta)),
    }));
  };

  const handleSelectRoom = () => {
    setShowGuestSelector(true);
  };

  const handleConfirmRoom = () => {
    const roomDetails = {
      roomId: _id,
      adults: guests.adults,
      kids: guests.kids,
      pets: guests.pets,
      roomName: title,
      price,
      images,
      description,
      includes,
      policy,
      features,
      isPetFriendly, // Pass it to next step
      checkin: formData.checkin,
      checkout: formData.checkout,
    };

    // Store in selected rooms (though usually singular flow now)
    const updatedSelectedRooms = [roomDetails];
    setSelectedRooms(updatedSelectedRooms);

    // Calculate totals for next step
    const totals = {
      totalAdults: guests.adults,
      totalKids: guests.kids,
      totalPets: guests.pets,
      roomNames: title
    };

    // Navigate immediately to Booking Step
    navigate("/booking-step", { state: { selectedRooms: updatedSelectedRooms, totals } });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -5 }}
      className={`bg-white border rounded-2xl p-6 md:p-8 flex flex-col md:flex-row gap-8 shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden group relative ${isSoldOut ? 'border-red-300 bg-gray-50 opacity-90' : 'border-gray-200'
        }`}
    >
      {/* Sold Out Badge */}
      {isSoldOut && (
        <div className="absolute top-4 right-4 z-10 bg-red-600 text-white px-4 py-2 rounded-full font-bold text-sm shadow-lg flex items-center gap-2">
          <span>🔴</span>
          <span>SOLD OUT</span>
        </div>
      )}

      {/* Left Image */}
      <motion.div
        whileHover={{ scale: isSoldOut ? 1 : 1.02 }}
        className={`relative w-full md:w-[550px] h-auto overflow-hidden rounded-xl shadow-lg ${isSoldOut ? 'opacity-60' : ''
          }`}
      >
        {images && images.length > 0 ? (
          <>
            <motion.img
              key={currentIndex}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              src={`${apiUrl}${images[currentIndex]}`}
              alt={title}
              className="w-full h-auto object-cover rounded-xl"
            />
            {/* Navigation Dots */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 bg-black/30 backdrop-blur-sm px-3 py-2 rounded-full">
              {images.map((_, i) => (
                <motion.button
                  key={i}
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setCurrentIndex(i)}
                  className={`h-2 w-2 rounded-full transition-all ${i === currentIndex
                    ? "bg-white scale-125"
                    : isSoldOut
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-white/50 hover:bg-white/75"
                    }`}
                  disabled={isSoldOut}
                >    </motion.button>
              ))}
            </div>
          </>
        ) : (
          <img
            src="/assets/home-bg.jpg"
            alt="default"
            className="w-full h-[230px] object-cover rounded-xl"
          />
        )}
      </motion.div>

      {/* 🧾 Right Content */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start">
            <h2 className="text-2xl font-semibold">
              {title}{" "}
              <span className="text-gray-500 text-sm font-normal">
                | Max Capacity 02
              </span>
            </h2>
          </div>

          <p className="mt-2 text-gray-700 leading-relaxed">{description}</p>

          <div className="grid md:grid-cols-2 gap-4 my-5">
            <div className="border border-gray-300 rounded-lg p-3 text-sm bg-gray-50">
              <p className="font-semibold mb-1">What’s Included</p>
              <ul className="list-disc list-inside space-y-1">
                {includes.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="border border-gray-300 rounded-lg p-3 text-sm bg-gray-50">
              <p className="font-semibold mb-1">Family Policy</p>
              <ul className="list-disc list-inside space-y-1">
                {policy.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-700">
            {features.map((f, i) => (
              <span key={i}>{f}</span>
            ))}
          </div>
        </div>

        {/* 💰 Price + Guests */}
        <div className="flex flex-wrap justify-between items-center mt-6">
          <p className="text-xl font-semibold">{price}</p>

          {!showGuestSelector ? (
            <motion.button
              whileHover={{ scale: isSoldOut ? 1 : 1.05 }}
              whileTap={{ scale: isSoldOut ? 1 : 0.95 }}
              onClick={isSoldOut ? undefined : handleSelectRoom}
              disabled={isSoldOut}
              className={`px-8 py-3 rounded-xl font-semibold transition-all shadow-lg ${isSoldOut
                ? "bg-gray-400 text-white cursor-not-allowed"
                : "bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 hover:shadow-xl"
                }`}
            >
              {isSoldOut ? "Sold Out" : (isSelected ? "Selected ✓" : "Select Room")}
            </motion.button>
          ) : (
            <div className="flex flex-col items-end">
              <div className="border border-gray-300 rounded-lg p-3 bg-white flex flex-col gap-2">
                {(isPetFriendly ? ["adults", "kids", "pets"] : ["adults", "kids"]).map((type) => (
                  <div
                    key={type}
                    className="flex justify-between items-center text-sm font-medium border-b last:border-none pb-1"
                  >
                    <span className="capitalize w-16">{type}</span>
                    <div className="flex items-center border border-gray-300 rounded px-2 py-0.5">
                      <span className="mx-2 w-4 text-center font-semibold">
                        {String(guests[type]).padStart(2, "0")}
                      </span>
                      <div className="flex flex-col">
                        <button
                          onClick={() => updateGuest(type, +1)}
                          className="text-xs text-gray-700 hover:text-green-800"
                        >
                          ▲
                        </button>
                        <button
                          onClick={() => updateGuest(type, -1)}
                          className="text-xs text-gray-700 hover:text-green-800"
                        >
                          ▼
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleConfirmRoom}
                className="mt-3 px-8 py-3 rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700"
              >
                Proceed to Booking
              </motion.button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default Rooms;
