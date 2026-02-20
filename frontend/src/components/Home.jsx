import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Roomheader from "./Roomheader";
import OurStory from "./OurStory";
import Testimonials from "./Testimonials";
import heroBg from "/assets/home-bg.jpg";

const Home = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    room: "",
    checkin: "",
    checkout: "",
    adults: "",
    kids: "",
    pets: "",
  });

  const [error, setError] = useState("");

  // handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError(""); // clear error when user types
  };

  // handle submit
  const handleSubmit = (e) => {
    e.preventDefault();

    const { room, checkin, checkout, adults, kids, pets, status } = formData;

    // Check all required fields
    if (!room || !checkin || !checkout || !adults || !kids || !pets) {
      setError("⚠️ Please fill in all the required fields before booking.");
      return;
    }

    // If all filled, navigate to rooms page
    navigate("/rooms", { state: formData });
  };

  return (
    <div className="w-full overflow-hidden">
      <section className="relative w-full mt-10 flex items-center justify-center px-4 sm:px-6 lg:px-8 min-h-[80vh] mb-24">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative flex flex-col md:flex-row items-stretch justify-between w-full md:w-[90%] lg:w-[85%] bg-white rounded-3xl md:rounded-[50px] shadow-2xl overflow-hidden border border-gray-100"
        >
          {/* Left Image Section */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="relative w-full md:w-1/2 h-[300px] sm:h-[400px] md:h-auto bg-cover bg-center overflow-hidden"
            style={{ backgroundImage: `url(${heroBg})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-black/60 via-black/40 to-black/60"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-green-900/20 to-transparent"></div>
          </motion.div>

          {/* Right Content Section */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="w-full md:w-1/2 p-6 sm:p-8 md:p-10 text-center md:text-left flex flex-col justify-center"
          >
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#064e3b] leading-tight mb-4 uppercase"
            >
              NOW YOU CAN ESCAPE TO <br className="hidden sm:block" /> YOUR OWN VILLAGE SQUARE
            </motion.h1>

            {/* Feature Badges */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-gray-700 text-sm sm:text-base mt-4"
            >
              {[
                { label: "Pet-Friendly", icon: "🐾" },
                { label: "Garden Paradise", icon: "🌿" },
                { label: "Private Pool", icon: "🏊" }
              ].map((badge, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6 + i * 0.1 }}
                  className="px-4 py-2 bg-green-50 rounded-full border border-green-100 text-[#064e3b] font-semibold text-xs sm:text-sm flex items-center gap-2"
                >
                  <span className="text-base">{badge.icon}</span> {badge.label}
                </motion.span>
              ))}
            </motion.div>

            {/* Booking Form */}
            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 my-6"
            >
              <select
                name="room"
                value={formData.room}
                onChange={handleChange}
                required
                className="border border-gray-300 rounded-lg py-3 px-4 w-full text-sm focus:outline-none focus:border-green-600 focus:ring-1 focus:ring-green-100 transition-all bg-white text-gray-700"
              >
                <option value="">Select Room</option>
                <option value="Saeng Chan">Saeng Chan</option>
                <option value="Leelawadee">Taantawan</option>
                <option value="Leelawadee">Baanburee</option>
                <option value="Leelawadee">JamJuree</option>
                <option value="Leelawadee">Chaba</option>
                <option value="Leelawadee">Leelawadee</option>
                <option value="Leelawadee">Rachawadee</option>
              </select>

              <input
                type="date"
                name="checkin"
                value={formData.checkin}
                onChange={handleChange}
                min={new Date().toISOString().split("T")[0]}
                required
                className="border border-gray-300 rounded-lg py-3 px-4 w-full text-sm focus:outline-none focus:border-green-600 focus:ring-1 focus:ring-green-100 transition-all bg-white text-gray-700"
              />

              <input
                type="date"
                name="checkout"
                value={formData.checkout}
                onChange={handleChange}
                min={formData.checkin || new Date().toISOString().split("T")[0]}
                required
                className="border border-gray-300 rounded-lg py-3 px-4 w-full text-sm focus:outline-none focus:border-green-600 focus:ring-1 focus:ring-green-100 transition-all bg-white text-gray-700"
              />

              <select
                name="adults"
                value={formData.adults}
                onChange={handleChange}
                required
                className="border border-gray-300 rounded-lg py-3 px-4 w-full text-sm focus:outline-none focus:border-green-600 focus:ring-1 focus:ring-green-100 transition-all bg-white text-gray-700"
              >
                <option value="">Select Adults</option>
                <option value="01">01</option>
                <option value="02">02</option>
                <option value="03">03</option>
              </select>

              <select
                name="kids"
                value={formData.kids}
                onChange={handleChange}
                required
                className="border border-gray-300 rounded-lg py-3 px-4 w-full text-sm focus:outline-none focus:border-green-600 focus:ring-1 focus:ring-green-100 transition-all bg-white text-gray-700"
              >
                <option value="">Select Kids</option>
                <option value="00">00</option>
                <option value="01">01</option>
                <option value="02">02</option>
              </select>

              <select
                name="pets"
                value={formData.pets}
                onChange={handleChange}
                required
                className="border border-gray-300 rounded-lg py-3 px-4 w-full text-sm focus:outline-none focus:border-green-600 focus:ring-1 focus:ring-green-100 transition-all bg-white text-gray-700"
              >
                <option value="">Select Pets</option>
                <option value="00">00</option>
                <option value="01">01</option>
              </select>

              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="col-span-1 sm:col-span-2 lg:col-span-3 bg-[#00a35c] text-white py-3 rounded-lg font-bold hover:bg-[#008f51] transition-all text-sm sm:text-base shadow-sm hover:shadow-md uppercase tracking-wide mt-2"
              >
                BOOK NOW
              </motion.button>
            </form>

            {/* Error Message */}
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-600 text-sm font-medium mt-2 text-center md:text-left bg-red-50 border border-red-200 rounded-lg p-3"
              >
                {error}
              </motion.p>
            )}

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="italic text-[#00a35c] font-bold mb-1 text-sm sm:text-base uppercase"
            >
              IT'S NOT A RESORT, IT'S AN EXPERIENCE
            </motion.p>
            {/* Removed extra description to match screenshot */}
          </motion.div>
        </motion.div>
      </section>

      {/* Rooms Section */}
      <Roomheader limit={3} />

      {/* Story Section */}
      <OurStory />

      {/* Testimonials Section */}
      <Testimonials />
    </div >
  );
};

export default Home;
