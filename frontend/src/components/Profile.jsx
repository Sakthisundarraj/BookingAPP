import React, { useState, useEffect } from "react";
import { User, Lock, Calendar, History, X, Check, MapPin, Clock, CreditCard, ChevronRight } from "lucide-react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

const apiUrl = import.meta.env.VITE_API_URL;

const Profile = () => {
    const [activeTab, setActiveTab] = useState("bookings");
    const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")) || null);
    const navigate = useNavigate();

    useEffect(() => {
        const handleAuthChange = () => {
            const storedUser = JSON.parse(localStorage.getItem("user"));
            setUser(storedUser);
            if (!storedUser) navigate("/login");
        };

        window.addEventListener("auth-change", handleAuthChange);
        return () => window.removeEventListener("auth-change", handleAuthChange);
    }, [navigate]);

    useEffect(() => {
        if (!user) navigate("/login");
    }, [user, navigate]);

    if (!user) return null;

    const navItems = [
        { id: "bookings", label: "My Bookings", icon: <History size={20} /> },
        { id: "password", label: "Security", icon: <Lock size={20} /> },
    ];

    return (
        <section className="min-h-screen bg-[#f8fafc] py-10 px-4 md:px-8 font-sans">
            <div className="max-w-6xl mx-auto">
                <div className="flex flex-col md:flex-row gap-8">

                    {/* Sidebar / User Info */}
                    <div className="w-full md:w-[300px] flex-shrink-0">
                        <div className="bg-white rounded-[24px] shadow-xl shadow-gray-100 p-8 text-center border border-gray-100 mb-6">
                            <div className="relative w-24 h-24 mx-auto mb-4">
                                <div className="w-full h-full rounded-full overflow-hidden border-4 border-white shadow-lg">
                                    {user.avatar ? (
                                        <img src={user.avatar.startsWith("http") ? user.avatar : `${apiUrl}${user.avatar}`} alt="Avatar" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center text-green-700">
                                            <User size={40} />
                                        </div>
                                    )}
                                </div>
                                <div className="absolute bottom-1 right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white"></div>
                            </div>
                            <h2 className="text-xl font-bold text-gray-800 mb-1">{user.name}</h2>
                            <p className="text-sm text-gray-500 font-medium">{user.email}</p>
                        </div>

                        {/* Navigation */}
                        <nav className="bg-white rounded-[24px] shadow-sm border border-gray-100 p-2 space-y-1">
                            {navItems.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => setActiveTab(item.id)}
                                    className={`w-full flex items-center justify-between px-5 py-3.5 rounded-xl transition-all duration-200 group ${activeTab === item.id
                                        ? "bg-green-50 text-green-800 font-bold"
                                        : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <span className={`transition ${activeTab === item.id ? "text-green-600" : "text-gray-400 group-hover:text-gray-600"}`}>
                                            {item.icon}
                                        </span>
                                        {item.label}
                                    </div>
                                    {activeTab === item.id && <ChevronRight size={16} className="text-green-600" />}
                                </button>
                            ))}
                        </nav>

                        <div className="mt-6 text-center">
                            <button
                                onClick={() => {
                                    localStorage.removeItem("user");
                                    localStorage.removeItem("token");
                                    navigate("/");
                                }}
                                className="text-sm font-semibold text-red-500 hover:text-red-600 px-4 py-2 hover:bg-red-50 rounded-lg transition"
                            >
                                Sign Out
                            </button>
                        </div>
                    </div>

                    {/* Content Area */}
                    <div className="flex-1">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeTab}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.2 }}
                            >
                                {activeTab === "bookings" ? <MyBookings user={user} /> : <ChangePassword user={user} />}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </section>
    );
};

// ---------------- SUB COMPONENTS ----------------

const MyBookings = ({ user }) => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState("active");

    const fetchBookings = async () => {
        try {
            console.log("🔍 [DEBUG] Profile fetching bookings for:", user.email);
            const res = await axios.post(`${apiUrl}/api/bookings/my-bookings`, { email: user.email });
            console.log("✅ [DEBUG] Bookings received:", res.data);
            setBookings(res.data);
        } catch (err) {
            console.error("❌ [DEBUG] Error fetching bookings:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, [user]);

    const now = new Date();
    const activeBookings = bookings.filter(b => b.status !== 'cancelled' && new Date(b.checkout) >= now);
    const historyBookings = bookings.filter(b => b.status === 'cancelled' || new Date(b.checkout) < now);

    if (loading) return (
        <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-700"></div>
        </div>
    );

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-800">My Bookings</h3>
                <div className="bg-white rounded-xl p-1 shadow-sm border border-gray-100 flex">
                    <button
                        onClick={() => setView("active")}
                        className={`px-4 py-1.5 text-sm font-semibold rounded-lg transition-all ${view === "active" ? "bg-green-100 text-green-800 shadow-sm" : "text-gray-500 hover:bg-gray-50"
                            }`}
                    >
                        Active ({activeBookings.length})
                    </button>
                    <button
                        onClick={() => setView("history")}
                        className={`px-4 py-1.5 text-sm font-semibold rounded-lg transition-all ${view === "history" ? "bg-green-100 text-green-800 shadow-sm" : "text-gray-500 hover:bg-gray-50"
                            }`}
                    >
                        History
                    </button>
                </div>
            </div>

            <div className="space-y-4">
                {view === "active" ? (
                    activeBookings.length > 0 ? (
                        activeBookings.map((booking) => (
                            <BookingCard key={booking._id} booking={booking} onUpdate={fetchBookings} />
                        ))
                    ) : (
                        <div className="text-center py-16 bg-white rounded-[24px] border border-dashed border-gray-200">
                            <div className="bg-green-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-green-700">
                                <Calendar size={24} />
                            </div>
                            <h4 className="font-bold text-gray-900 text-lg mb-1">No upcoming trips</h4>
                            <p className="text-gray-500 mb-6 max-w-xs mx-auto text-sm">You haven't booked any rooms yet. Time to plan your next escape?</p>
                            <a href="/rooms" className="bg-green-700 text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-green-800 transition shadow-lg shadow-green-900/10">
                                Find a Room
                            </a>
                        </div>
                    )
                ) : (
                    historyBookings.length > 0 ? (
                        historyBookings.map((booking) => (
                            <BookingCard key={booking._id} booking={booking} onUpdate={fetchBookings} isHistory={true} />
                        ))
                    ) : (
                        <p className="text-gray-400 text-center py-12 text-sm font-medium">No booking history yet.</p>
                    )
                )}
            </div>
        </div>
    );
};

const BookingCard = ({ booking, onUpdate, isHistory }) => {
    const [showReschedule, setShowReschedule] = useState(false);
    const isCancelled = booking.status === "cancelled";
    const canReschedule = (booking.rescheduledCount || 0) < 1 && !isCancelled;

    const handleCancel = async () => {
        if (!window.confirm("Are you sure you want to cancel this booking? This action cannot be undone.")) return;
        try {
            await axios.post(`${apiUrl}/api/bookings/cancel/${booking._id}`);
            alert("Booking cancelled.");
            onUpdate();
        } catch (err) {
            alert("Failed to cancel: " + (err.response?.data?.message || err.message));
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`group bg-white rounded-[20px] p-6 border transition-all duration-300 relative overflow-hidden ${isHistory ? 'opacity-80 hover:opacity-100 border-gray-100' : 'border-gray-100 shadow-sm hover:shadow-lg'
                }`}
        >
            <div className="absolute top-0 right-0 p-4">
                <span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${booking.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                    booking.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-600'
                    }`}>
                    {booking.status}
                </span>
            </div>

            <div className="flex flex-col md:flex-row gap-6">
                {/* Visual Stick/Decor */}
                <div className={`hidden md:block w-1.5 rounded-full ${isHistory ? 'bg-gray-200' : 'bg-green-600'}`}></div>

                <div className="flex-1">
                    <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">
                        BN-{booking._id.slice(-6)}
                    </div>
                    <h4 className="text-xl font-bold text-gray-900 mb-4">{booking.roomNames}</h4>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                        <div>
                            <span className="flex items-center gap-1.5 text-xs font-bold text-gray-400 uppercase mb-1">
                                <Calendar size={12} /> Check-in
                            </span>
                            <span className="font-semibold text-gray-700 text-sm">
                                {new Date(booking.checkin).toDateString()}
                            </span>
                        </div>
                        <div>
                            <span className="flex items-center gap-1.5 text-xs font-bold text-gray-400 uppercase mb-1">
                                <Calendar size={12} /> Check-out
                            </span>
                            <span className="font-semibold text-gray-700 text-sm">
                                {new Date(booking.checkout).toDateString()}
                            </span>
                        </div>
                        <div>
                            <span className="flex items-center gap-1.5 text-xs font-bold text-gray-400 uppercase mb-1">
                                <CreditCard size={12} /> Total
                            </span>
                            <span className="font-bold text-gray-900 text-sm">₹{booking.totalAmount.toLocaleString()}</span>
                        </div>
                        <div>
                            <span className="flex items-center gap-1.5 text-xs font-bold text-gray-400 uppercase mb-1">
                                <MapPin size={12} /> Guests
                            </span>
                            <span className="font-semibold text-gray-700 text-sm">
                                {booking.adults} Ad, {booking.kids} Kid
                            </span>
                        </div>
                    </div>

                    {!isHistory && !isCancelled && (
                        <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-50">
                            <button
                                onClick={() => setShowReschedule(true)}
                                disabled={!canReschedule}
                                className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider border transition-colors ${canReschedule
                                    ? 'border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                    : 'border-gray-100 text-gray-300 cursor-not-allowed'
                                    }`}
                            >
                                {booking.rescheduledCount > 0 ? "Date Changed" : "Reschedule"}
                            </button>

                            <button
                                onClick={handleCancel}
                                className="px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider border border-red-100 text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    )}

                    {isHistory && (
                        <div className="pt-4 border-t border-gray-50">
                            <span className="text-xs font-medium text-gray-400">Completed on {new Date(booking.updatedAt).toLocaleDateString()}</span>
                        </div>
                    )}
                </div>
            </div>

            {showReschedule && (
                <RescheduleModal booking={booking} onClose={() => setShowReschedule(false)} onUpdate={onUpdate} />
            )}
        </motion.div>
    );
};

const RescheduleModal = ({ booking, onClose, onUpdate }) => {
    const [dates, setDates] = useState({
        checkin: booking.checkin ? new Date(booking.checkin).toISOString().slice(0, 16) : "",
        checkout: booking.checkout ? new Date(booking.checkout).toISOString().slice(0, 16) : ""
    });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await axios.post(`${apiUrl}/api/bookings/reschedule/${booking._id}`, {
                newCheckin: dates.checkin,
                newCheckout: dates.checkout
            });
            alert("Dates updated successfully!");
            onUpdate();
            onClose();
        } catch (err) {
            alert(err.response?.data?.message || "Failed to reschedule");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/95 backdrop-blur-sm p-4 overflow-hidden rounded-[20px]">
            <div className="w-full max-w-sm">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-gray-800">Change Dates</h3>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition"><X size={18} /></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">New Check-in</label>
                        <input
                            type="datetime-local"
                            value={dates.checkin}
                            onChange={e => setDates({ ...dates, checkin: e.target.value })}
                            min={new Date().toISOString().slice(0, 16)}
                            className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-green-800/20 outline-none"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">New Check-out</label>
                        <input
                            type="datetime-local"
                            value={dates.checkout}
                            onChange={e => setDates({ ...dates, checkout: e.target.value })}
                            min={dates.checkin || new Date().toISOString().slice(0, 16)}
                            className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-green-800/20 outline-none"
                            required
                        />
                    </div>
                    <button disabled={loading} className="w-full bg-green-800 text-white py-3 rounded-xl font-bold hover:bg-green-900 transition mt-2">
                        {loading ? "Confirming..." : "Update Booking"}
                    </button>
                    <p className="text-xs text-center text-orange-600 font-medium bg-orange-50 py-2 rounded-lg">Note: You can only reschedule once.</p>
                </form>
            </div>
        </div>
    );
};

const ChangePassword = ({ user }) => {
    const [form, setForm] = useState({ email: user.email, newPassword: "" });
    const [loading, setLoading] = useState(false);

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await axios.post(`${apiUrl}/api/auth/reset-password`, form);
            alert("Password changed successfully");
            setForm({ ...form, newPassword: "" });
        } catch (err) {
            alert("Failed to change password");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 p-8 max-w-lg mx-auto md:mx-0">
            <h3 className="text-xl font-bold text-gray-800 mb-6">Security Settings</h3>
            <form onSubmit={handlePasswordChange} className="space-y-5">
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Email Address</label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <span className="text-gray-400">@</span>
                        </div>
                        <input type="email" value={form.email} disabled className="w-full border border-gray-200 rounded-xl p-3 pl-8 bg-gray-50 text-gray-500 text-sm font-medium" />
                    </div>
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-2">New Password</label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Lock size={16} className="text-gray-400" />
                        </div>
                        <input
                            type="password"
                            placeholder="Enter new strong password"
                            value={form.newPassword}
                            onChange={e => setForm({ ...form, newPassword: e.target.value })}
                            className="w-full border border-gray-200 rounded-xl p-3 pl-10 text-sm focus:ring-2 focus:ring-green-800/10 focus:border-green-800 outline-none transition"
                            required
                        />
                    </div>
                </div>
                <div className="pt-2">
                    <button disabled={loading || !form.newPassword} className="bg-gray-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-black transition w-full shadow-lg shadow-gray-900/20">
                        {loading ? "Updating..." : "Update Password"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default Profile;
