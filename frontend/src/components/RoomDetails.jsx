import React, { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";
import { useBooking } from "../context/BookingContext.jsx";

const apiUrl = import.meta.env.VITE_API_URL;

const RoomDetails = () => {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useAuth();

    // Ideally, room data comes from previous page to avoid refetching, 
    // but we can fallback to fetch if direct link.
    const initialRoom = location.state?.room;
    // NOTE: location.state.room might be missing the `_id` if we spread {...props} in Rooms.jsx but it should be fine.
    // Actually, in Rooms.jsx we passed `room` as props, so it should be there.

    const [room, setRoom] = useState(initialRoom || null);
    const [loading, setLoading] = useState(!initialRoom);

    const { bookingDetails, updateBooking } = useBooking();
    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        if (!room) {
            const fetchRoom = async () => {
                try {
                    const res = await axios.get(`${apiUrl}/api/rooms/${id}`);
                    setRoom(res.data);
                } catch (err) {
                    console.error("Error fetching room details:", err);
                } finally {
                    setLoading(false);
                }
            };
            fetchRoom();
        }
    }, [id, room]);

    const updateGuest = (type, delta) => {
        const newVal = Math.max(0, Math.min(5, (parseInt(bookingDetails[type]) || 0) + delta));
        updateBooking({ [type]: String(newVal) });
    };

    const handleProceed = () => {
        // Prepare selection
        const selectedRooms = [{
            roomId: room._id,
            roomName: room.title,
            price: room.price,
            images: room.images,
            description: room.description,
            includes: room.includes,
            policy: room.policy,
            features: room.features,
            adults: parseInt(bookingDetails.adults),
            kids: parseInt(bookingDetails.kids),
            pets: parseInt(bookingDetails.pets),
            checkin: bookingDetails.checkin,
            checkout: bookingDetails.checkout
        }];

        const totals = {
            totalAdults: parseInt(bookingDetails.adults),
            totalKids: parseInt(bookingDetails.kids),
            totalPets: parseInt(bookingDetails.pets),
            roomNames: room.title,
            totalPrice: parseFloat(String(room.price).replace(/[^\d.]/g, "")) || 0
        };

        if (user) {
            // Skip booking-step if logged in
            navigate("/next-step", { state: { selectedRooms, totals } });
        } else {
            navigate("/booking-step", { state: { selectedRooms, totals } });
        }
    };

    if (loading) return <div className="text-center py-20">Loading...</div>;
    if (!room) return <div className="text-center py-20">Room not found</div>;

    return (
        <section className="min-h-screen px-4 md:px-20 py-8 md:py-12 bg-gray-50 text-gray-800">
            <button
                onClick={() => navigate(-1)}
                className="mb-6 flex items-center gap-2 text-green-700 font-semibold hover:underline"
            >
                ← Back to Rooms
            </button>

            <div className="max-w-6xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col md:flex-row">
                {/* Images */}
                <div className="w-full md:w-1/2 h-96 md:h-auto relative bg-black">
                    {room.images && room.images.length > 0 ? (
                        <>
                            <img
                                src={`${apiUrl}${room.images[currentIndex]}`}
                                alt={room.title}
                                className="w-full h-full object-cover opacity-90"
                            />
                            <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
                                {room.images.map((_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setCurrentIndex(i)}
                                        className={`w-3 h-3 rounded-full ${i === currentIndex ? "bg-white" : "bg-white/50"}`}
                                    />
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="w-full h-full bg-gray-300 flex items-center justify-center">No Image</div>
                    )}
                </div>

                {/* Content */}
                <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-between">
                    <div>
                        <h1 className="text-4xl font-bold mb-2 text-green-800">{room.title}</h1>
                        <p className="text-gray-500 mb-6 flex items-center gap-2">
                            <span>Max Capacity: {room.capacity || 2} Adults</span>
                        </p>
                        <p className="text-gray-600 leading-relaxed mb-8">{room.description}</p>

                        <div className="grid grid-cols-2 gap-6 mb-8">
                            <div>
                                <h3 className="font-semibold text-gray-800 mb-2">Features</h3>
                                <ul className="text-sm text-gray-600 space-y-1">
                                    {room.features?.map((f, i) => <li key={i}>• {f}</li>)}
                                </ul>
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-800 mb-2">Policy</h3>
                                <ul className="text-sm text-gray-600 space-y-1">
                                    {room.policy?.map((p, i) => <li key={i}>• {p}</li>)}
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Booking Control */}
                    <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
                        <div className="flex justify-between items-center mb-6">
                            <span className="text-2xl font-bold text-green-800">{room.price}</span>
                        </div>

                        {/* Dates Selector */}
                        <div className="grid grid-cols-2 gap-4 mb-6 pt-4 border-t border-gray-100">
                            <div className="flex flex-col">
                                <label className="text-xs font-bold text-gray-500 uppercase mb-1">Check-in</label>
                                <input
                                    type="date"
                                    value={bookingDetails.checkin}
                                    min={new Date().toISOString().split("T")[0]}
                                    onChange={(e) => updateBooking({ checkin: e.target.value })}
                                    className="w-full p-2 border border-gray-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-green-800 outline-none"
                                />
                            </div>
                            <div className="flex flex-col">
                                <label className="text-xs font-bold text-gray-500 uppercase mb-1">Check-out</label>
                                <input
                                    type="date"
                                    value={bookingDetails.checkout}
                                    min={bookingDetails.checkin || new Date().toISOString().split("T")[0]}
                                    onChange={(e) => updateBooking({ checkout: e.target.value })}
                                    className="w-full p-2 border border-gray-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-green-800 outline-none"
                                />
                            </div>
                        </div>

                        {/* Guest Selector */}
                        <div className="space-y-4 mb-8">
                            <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Guests & Pets</label>
                            {["adults", "kids", "pets"].map(type => (
                                <div key={type} className="flex justify-between items-center bg-white p-3 border border-gray-100 rounded-xl shadow-sm">
                                    <div className="flex flex-col">
                                        <span className="capitalize font-bold text-gray-800 text-sm">
                                            {type === "adults" ? "Adults" : type === "kids" ? "Children" : "Pets"}
                                        </span>
                                        <span className="text-[10px] text-gray-400">
                                            {type === "adults" ? "Age 12+" : type === "kids" ? "Age 2-12" : "Allowed"}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-4 bg-gray-50 rounded-lg px-2 py-1">
                                        <motion.button
                                            whileTap={{ scale: 0.9 }}
                                            onClick={() => updateGuest(type, -1)}
                                            className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-green-700 transition-colors bg-white rounded-md border border-gray-200 shadow-sm"
                                        >
                                            -
                                        </motion.button>
                                        <span className="w-4 text-center font-bold text-green-800">{bookingDetails[type]}</span>
                                        <motion.button
                                            whileTap={{ scale: 0.9 }}
                                            onClick={() => updateGuest(type, 1)}
                                            className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-green-700 transition-colors bg-white rounded-md border border-gray-200 shadow-sm"
                                        >
                                            +
                                        </motion.button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleProceed}
                            className="w-full bg-green-700 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-green-800 transition-all text-lg"
                        >
                            Proceed To Book
                        </motion.button>
                        <p className="text-center text-xs text-gray-400 mt-3">You will check out on the next page</p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default RoomDetails;
