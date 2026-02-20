import React, { useState, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
const apiUrl = import.meta.env.VITE_API_URL;
const Roomheader = ({ limit }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const formData = location.state || {
    room: "",
    checkin: "",
    checkout: "",
    adults: "",
    kids: "",
    pets: "",
    capacity: "",
    noOfRooms: "",
  };

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  // 🔹 Fetch all rooms from backend (no filtering)
  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const res = await axios.get(`${apiUrl}/api/rooms`);
        // Ensure rooms is always an array
        const data = Array.isArray(res.data) ? res.data : [];
        setRooms(data);
      } catch (error) {
        console.error("Error fetching rooms:", error);
        // Ensure rooms is always an array even on error
        setRooms([]);
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();
  }, []);

  const displayedRooms = limit ? rooms.slice(0, limit) : rooms;

  return (
    <section className="min-h-screen bg-[#f8f8f8] px-4 md:px-20 py-5 font-sans text-gray-800">
      <h1 className="text-3xl font-semibold mb-10 text-center">Our Rooms</h1>

      {/* 🔹 Loader or Empty State */}
      {loading ? (
        <p className="text-center text-gray-500">Loading rooms...</p>
      ) : displayedRooms.length === 0 ? (
        <p className="text-center text-gray-500">No rooms found in the database. Please contact the administrator.</p>
      ) : (
        <>
          {displayedRooms.map((room, index) => (
            <RoomCard
              key={room._id || index}
              {...room}
              index={index}
              formData={formData}
            />
          ))}
          {limit && rooms.length > limit && (
            <div className="flex justify-center mt-8">
              <button
                onClick={() => navigate("/rooms")}
                className="bg-[#1a3c34] text-white px-8 py-3 rounded-full font-semibold hover:bg-[#2d5a4a] transition-all shadow-lg hover:shadow-xl"
              >
                See All Rooms
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
};

// ✅ Room Card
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
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showGuestSelector, setShowGuestSelector] = useState(false);
  const navigate = useNavigate();

  // Initialize guests from formData or defaults
  const [guests, setGuests] = useState({
    adults: parseInt(formData.adults) || 2,
    kids: parseInt(formData.kids) || 0,
    pets: parseInt(formData.pets) || 0,
  });

  // 🔹 Auto-slide every 4 seconds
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

  const currentImage = useMemo(() => images[currentIndex], [images, currentIndex]);

  const handleBookNow = () => {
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
    };

    const selectedRooms = [roomDetails];

    // Calculate totals for next step
    const totals = {
      totalAdults: guests.adults,
      totalKids: guests.kids,
      totalPets: guests.pets,
      roomNames: title
    };

    navigate("/booking-step", {
      state: {
        selectedRooms,
        totals,
        // Pass original dates if available from home search, but usually default
        ...formData
      }
    });
  };

  return (
    <div className="bg-white border border-gray-300 rounded-xl p-6 flex flex-col md:flex-row gap-8 mb-10 shadow-sm hover:shadow-md transition-all duration-300">
      {/* 🔹 Left - Image Carousel */}
      <div className="relative w-full md:w-[550px] h-auto overflow-hidden rounded-lg">
        {images && images.length > 0 ? (
          <>
            <img
              src={`${apiUrl}${images[currentIndex]}`}
              alt={title}
              className="w-full h-auto object-cover transition-all duration-700 rounded-lg"
            />
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
              {Array.isArray(images) && images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentIndex(i)}
                  className={`h-2 w-2 rounded-full ${i === currentIndex
                    ? "bg-green-700 scale-110"
                    : "bg-gray-400 hover:bg-gray-500"
                    }`}
                />
              ))}
            </div>
          </>
        ) : (
          <img
            src="/assets/home-bg.jpg"
            alt="default"
            className="w-full h-[230px] object-cover rounded-lg"
          />
        )}
      </div>

      {/* 🔹 Right - Content */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start">
            <h2 className="text-2xl font-semibold tracking-wide">
              {title}{" "}
              <span className="text-gray-500 font-normal">
                | {String(index + 1).padStart(2, "0")}
              </span>
            </h2>
          </div>

          <p className="mt-3 text-gray-700 leading-relaxed text-[15px]">
            {description}
          </p>

          <div className="grid md:grid-cols-2 gap-4 my-5">
            <div className="border border-gray-300 rounded-md p-3 text-sm bg-gray-50">
              <p className="font-semibold mb-1">What’s Included</p>
              <ul className="list-disc list-inside space-y-1">
                {Array.isArray(includes) && includes.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="border border-gray-300 rounded-md p-3 text-sm bg-gray-50">
              <p className="font-semibold mb-1">Family Policy</p>
              <ul className="list-disc list-inside space-y-1">
                {Array.isArray(policy) && policy.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-700">
            {Array.isArray(features) && features.map((f, i) => (
              <span key={i}>{f}</span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap justify-between items-center mt-6">
          <p className="text-lg font-semibold">{price}</p>

          {!showGuestSelector ? (
            <button
              onClick={handleBookNow}
              className="bg-green-900 text-white px-6 py-2 rounded-md hover:bg-green-800 transition"
            >
              BOOK NOW
            </button>
          ) : (
            <div className="flex flex-col items-end w-full md:w-auto mt-4 md:mt-0">
              <div className="border border-gray-300 rounded-lg p-3 bg-white flex flex-col gap-2 w-full md:w-64 mb-3 shadow-lg">
                {["adults", "kids", "pets"].map((type) => (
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
              <button
                onClick={handleConfirmRoom}
                className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-2.5 rounded-lg font-bold hover:from-green-700 hover:to-emerald-700 shadow-md"
              >
                Confirm & Proceed
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Roomheader;
