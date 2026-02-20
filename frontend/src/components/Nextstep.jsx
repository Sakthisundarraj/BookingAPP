import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { User } from "lucide-react";

const Nextstep = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // 🟢 Get selected room details from navigation state
  const { selectedRooms, totals } = location.state || {};
  console.log("nextstep selectedRooms:", selectedRooms);
  console.log("nextstep totals:", totals);

  // Default user data (from localStorage or fallback)
  const storedUser = JSON.parse(localStorage.getItem("user")) || {
    name: "Ankit Pandey",
    phone: "9305852525",
    email: "ankitpandey@gmail.com",
    avatar: "",
  };

  // Combined totals for editable fields
  const [formData, setFormData] = useState({
    name: storedUser.name,
    phone: storedUser.phone,
    email: storedUser.email,
    avatar: storedUser.avatar,
    adults: totals?.totalAdults || 0,
    kids: totals?.totalKids || 0,
    pets: totals?.totalPets || 0,
    kidsAges: Array(totals?.totalKids || 0).fill(""),
    specialRequest: " ",
    checkin: selectedRooms?.[0]?.checkin,
    checkout: selectedRooms?.[0]?.checkout,
    roomNames: totals?.roomNames || "",
  });

  const [extraChildCharge, setExtraChildCharge] = useState(0);

  // 🧠 Handle guest info change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // 🧠 Handle change in kids count
  const handleKidsChange = (e) => {
    const count = Number(e.target.value);
    setFormData((prev) => ({
      ...prev,
      kids: count,
      kidsAges: Array(count).fill(""),
    }));
  };

  // 🧠 Handle individual kid age change + extra charge calculation
  const handleKidAgeChange = (index, value) => {
    const updatedAges = [...formData.kidsAges];
    updatedAges[index] = value;

    // Calculate extra charge: 2500 for every kid older than 8
    const extraCharge = updatedAges.reduce(
      (acc, age) => (Number(age) > 8 ? acc + 2500 : acc),
      0
    );

    setFormData((prev) => ({ ...prev, kidsAges: updatedAges }));
    setExtraChildCharge(extraCharge);
  };

  // 🧾 Handle Pay Now
  const handlePayNow = () => {
    const checkinDate = new Date(formData.checkin);
    const checkoutDate = new Date(formData.checkout);
    const calculatedNights = Math.ceil(
      (checkoutDate - checkinDate) / (1000 * 60 * 60 * 24)
    );

    // Merge room details and user/reservation info
    const paymentData = {
      selectedRooms,
      ...formData,
      extraChildCharge,
      nights: calculatedNights,
    };

    navigate("/addons", { state: { paymentData, totals } });
  };

  return (

    <section className="min-h-screen flex justify-center items-center bg-[#FCFBF7] py-8 px-4 font-sans">
      <div className="max-w-5xl w-full flex flex-col md:flex-row bg-white rounded-3xl overflow-hidden shadow-2xl">
        {/* Left Image */}
        <div className="md:w-[45%] w-full h-64 md:h-auto relative">
          <img
            src="/assets/home-bg.jpg"
            alt="Rooms"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/20"></div>
        </div>

        {/* Right Section */}
        <div className="md:w-[55%] w-full p-8 md:p-10 flex flex-col justify-center">
          <h2 className="text-2xl md:text-3xl font-bold text-[#1a3c34] mb-2 font-serif">
            Now You Can Escape to Your Own Village Square
          </h2>

          <div className="flex items-center gap-4 text-xs font-semibold text-gray-500 mb-6 uppercase tracking-wider">
            {selectedRooms?.[0]?.isPetFriendly && (
              <span className="flex items-center gap-1"><span className="text-green-600">🐾</span> Pet-Friendly</span>
            )}
            <span className="text-gray-300">|</span>
            <span className="flex items-center gap-1"><span className="text-green-600">🌿</span> Garden Paradise</span>
            <span className="text-gray-300">|</span>
            <span className="flex items-center gap-1"><span className="text-green-600">🏖️</span> Private Pool</span>
          </div>

          <div className="space-y-5">
            {/* Step 1 - Guest Info */}
            <div className="flex items-center gap-3">
              <span className="text-lg font-bold text-gray-400">1.</span>
              <div className="flex items-center border border-gray-300 rounded-lg px-3 py-2 w-full md:w-64 shadow-sm">
                <User className="text-gray-400 mr-2" size={18} />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="outline-none bg-transparent text-gray-800 font-medium text-sm w-full placeholder-gray-400"
                  placeholder="Your Name"
                />
              </div>
            </div>

            {/* Step 2 - Reservation */}
            <div className="flex items-center gap-3">
              <span className="text-lg font-bold text-gray-400">2.</span>
              <div className="border border-gray-300 rounded-lg px-4 py-2 text-gray-600 font-bold text-xs tracking-wider shadow-sm uppercase">
                YOUR RESERVATION
              </div>
            </div>

            {/* Reservation Info */}
            <div className="pl-8 space-y-4">
              <p className="text-sm text-gray-500">
                Guest Details for <span className="text-green-700 font-bold">{formData.roomNames}</span>
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative">
                  <label className="text-xs text-gray-400 absolute -top-2 left-0 bg-white px-1">Phone No.</label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full border-b border-gray-300 py-1 text-sm text-gray-800 focus:border-green-700 outline-none bg-transparent"
                  />
                </div>
                <div className="relative">
                  <label className="text-xs text-gray-400 absolute -top-2 left-0 bg-white px-1">Email Id.</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full border-b border-gray-300 py-1 text-sm text-gray-800 focus:border-green-700 outline-none bg-transparent"
                  />
                </div>
              </div>

              {/* Adults / Kids / Pets */}
              <div className="flex flex-wrap gap-3">
                <div className="border border-gray-300 rounded-lg px-3 py-2 flex items-center gap-2 shadow-sm bg-white">
                  <span className="text-xs text-gray-500 font-medium uppercase">Adults</span>
                  <span className="text-gray-300">|</span>
                  <input
                    type="number"
                    name="adults"
                    min="1"
                    value={formData.adults.toString().padStart(2, "0")}
                    onChange={handleChange}
                    className="w-8 outline-none bg-transparent text-center font-semibold text-gray-700 text-sm"
                  />
                </div>

                <div className="border border-gray-300 rounded-lg px-3 py-2 flex items-center gap-2 shadow-sm bg-white">
                  <span className="text-xs text-gray-500 font-medium uppercase">Kids</span>
                  <span className="text-gray-300">|</span>
                  <input
                    type="number"
                    name="kids"
                    min="0"
                    value={formData.kids.toString().padStart(2, "0")}
                    onChange={handleKidsChange}
                    className="w-8 outline-none bg-transparent text-center font-semibold text-gray-700 text-sm"
                  />
                </div>

                {selectedRooms?.[0]?.isPetFriendly && (
                  <div className="border border-gray-300 rounded-lg px-3 py-2 flex items-center gap-2 shadow-sm bg-white">
                    <span className="text-xs text-gray-500 font-medium uppercase">Pets</span>
                    <span className="text-gray-300">|</span>
                    <input
                      type="number"
                      name="pets"
                      min="0"
                      value={formData.pets.toString().padStart(2, "0")}
                      onChange={handleChange}
                      className="w-8 outline-none bg-transparent text-center font-semibold text-gray-700 text-sm"
                    />
                  </div>
                )}
              </div>

              {/* Kids Age Selector */}
              {formData.kids > 0 && (
                <div className="flex flex-wrap gap-2 mt-1">
                  {formData.kidsAges.map((age, index) => (
                    <div key={index} className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-1.5 text-xs">
                      <span className="text-gray-500 font-medium">Kid {index + 1}:</span>
                      <select
                        value={age}
                        onChange={(e) => handleKidAgeChange(index, e.target.value)}
                        className="bg-transparent outline-none text-gray-700 font-semibold cursor-pointer"
                      >
                        <option value="">Age needed</option>
                        {Array.from({ length: 18 }, (_, i) => (
                          <option key={i} value={i}>{i} yrs</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              )}

              <div className="relative mt-2">
                <label className="text-xs text-gray-400 absolute -top-2 left-0 bg-white px-1">Special Request</label>
                <input
                  type="text"
                  name="specialRequest"
                  value={formData.specialRequest}
                  onChange={handleChange}
                  className="w-full border-b border-gray-300 py-1 text-sm text-gray-800 focus:border-green-700 outline-none bg-transparent"
                />
              </div>

              {/* Check-in / Check-out */}
              <div className="flex flex-col sm:flex-row gap-4 mt-2">
                <div className="flex items-center border border-gray-300 rounded-lg px-3 py-2 w-full shadow-sm bg-white">
                  <span className="text-xs text-gray-500 font-bold mr-2 uppercase w-16">Check-in</span>
                  <span className="text-gray-300 mr-2">|</span>
                  <input
                    type="date"
                    name="checkin"
                    value={formData.checkin}
                    onChange={handleChange}
                    min={new Date().toISOString().split("T")[0]}
                    className="outline-none bg-transparent text-sm text-gray-700 flex-1 font-medium"
                  />
                </div>

                <div className="flex items-center border border-gray-300 rounded-lg px-3 py-2 w-full shadow-sm bg-white">
                  <span className="text-xs text-gray-500 font-bold mr-2 uppercase w-16">Check-out</span>
                  <span className="text-gray-300 mr-2">|</span>
                  <input
                    type="date"
                    name="checkout"
                    value={formData.checkout}
                    onChange={handleChange}
                    min={formData.checkin || new Date().toISOString().split("T")[0]}
                    className="outline-none bg-transparent text-sm text-gray-700 flex-1 font-medium"
                  />
                </div>
              </div>
            </div>

            {/* Continue Button */}
            <div className="flex justify-end pt-4">
              <button
                onClick={handlePayNow}
                className="bg-[#063D2C] text-white px-8 py-3 rounded-lg font-bold text-sm hover:bg-[#052e21] transition-all shadow-md tracking-wider uppercase"
              >
                CONTINUE
              </button>
            </div>

            <p className="text-[10px] text-gray-400 mt-4 leading-relaxed max-w-md">
              Relax in a handcrafted homestay where Malnad tradition meets modern comfort, surrounded by gardens and local charm.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Nextstep;
