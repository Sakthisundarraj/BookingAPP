import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const AddOns = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { paymentData, totals } = location.state || {}; // From Nextstep

    // Add-ons State
    const [addOns, setAddOns] = useState({
        meal: "none", // none, veg, non-veg
        pepper: 0,
        coffee: 0,
        honey: 0,
        specialRequest: paymentData?.specialRequest || "",
    });

    const PRICES = {
        pepper: 250, // Example price
        coffee: 350,
        honey: 400,
        lunch_veg: 300,
        lunch_non_veg: 400,
        dinner_veg: 300,
        dinner_non_veg: 400,
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setAddOns((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleCounter = (name, delta) => {
        setAddOns((prev) => ({
            ...prev,
            [name]: Math.max(0, prev[name] + delta),
        }));
    };

    const handleProceed = () => {
        // Construct Add-ons Array for Backend
        const finalAddOns = [];
        if (addOns.meal !== "none") {
            const price = addOns.meal === "veg" ? PRICES.lunch_veg : PRICES.lunch_non_veg;
            finalAddOns.push({ name: `Meal (${addOns.meal})`, price: price, quantity: 1 });
        }
        if (addOns.pepper > 0) finalAddOns.push({ name: "Pepper", price: PRICES.pepper, quantity: addOns.pepper });
        if (addOns.coffee > 0) finalAddOns.push({ name: "Coffee", price: PRICES.coffee, quantity: addOns.coffee });
        if (addOns.honey > 0) finalAddOns.push({ name: "Honey", price: PRICES.honey, quantity: addOns.honey });

        // Merge with Payment Data
        const updatedPaymentData = {
            ...paymentData,
            addOns: finalAddOns,
            specialRequest: addOns.specialRequest, // Update special request if changed here
        };

        navigate("/payment", { state: { paymentData: updatedPaymentData, totals } });
    };

    return (
        <section className="min-h-screen flex justify-center items-start bg-gray-50 py-10 px-4">
            <div className="max-w-4xl w-full bg-white rounded-3xl shadow-lg overflow-hidden p-8">
                <h2 className="text-2xl font-bold mb-6 text-center text-green-900">Enhance Your Stay</h2>

                {/* 🥘 Meals */}
                {/* 🥘 Meals */}
                <div className="mb-8 border-b pb-6">
                    <h3 className="text-lg font-semibold mb-3">Select Meals (Lunch / Dinner)</h3>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <label className="flex items-center gap-2 cursor-pointer bg-gray-50 px-4 py-2 rounded-lg border border-gray-200 hover:border-green-500 transition">
                            <input
                                type="radio"
                                name="meal"
                                value="none"
                                checked={addOns.meal === "none"}
                                onChange={handleChange}
                                className="accent-green-700 w-4 h-4"
                            />
                            <span className="text-gray-700">None</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer bg-gray-50 px-4 py-2 rounded-lg border border-gray-200 hover:border-green-500 transition">
                            <input
                                type="radio"
                                name="meal"
                                value="veg"
                                checked={addOns.meal === "veg"}
                                onChange={handleChange}
                                className="accent-green-700 w-4 h-4"
                            />
                            <span className="text-gray-700">Veg (₹{PRICES.lunch_veg}/person)</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer bg-gray-50 px-4 py-2 rounded-lg border border-gray-200 hover:border-green-500 transition">
                            <input
                                type="radio"
                                name="meal"
                                value="non-veg"
                                checked={addOns.meal === "non-veg"}
                                onChange={handleChange}
                                className="accent-green-700 w-4 h-4"
                            />
                            <span className="text-gray-700">Non-Veg (₹{PRICES.lunch_non_veg}/person)</span>
                        </label>
                    </div>
                </div>

                {/* 🛍️ Purchases */}
                <div className="mb-8 border-b pb-6">
                    <h3 className="text-lg font-semibold mb-4">Take Home Local Delights</h3>
                    <div className="grid md:grid-cols-3 gap-6">
                        {[
                            { id: "pepper", label: "Pepper (250g)", price: PRICES.pepper },
                            { id: "coffee", label: "Coffee Powder (250g)", price: PRICES.coffee },
                            { id: "honey", label: "Organic Honey (500g)", price: PRICES.honey },
                        ].map((item) => (
                            <div key={item.id} className="bg-gray-50 p-4 rounded-xl border flex flex-col items-center">
                                <span className="font-medium">{item.label}</span>
                                <span className="text-sm text-gray-500 mb-3">₹{item.price}</span>
                                <div className="flex items-center border border-gray-300 rounded-md bg-white">
                                    <button
                                        onClick={() => handleCounter(item.id, -1)}
                                        className="px-3 py-1 hover:bg-gray-100"
                                    >
                                        -
                                    </button>
                                    <span className="w-8 text-center">{addOns[item.id]}</span>
                                    <button
                                        onClick={() => handleCounter(item.id, 1)}
                                        className="px-3 py-1 hover:bg-gray-100"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 📝 Special Request */}
                <div className="mb-8">
                    <h3 className="text-lg font-semibold mb-2">Any Special Requests?</h3>
                    <textarea
                        name="specialRequest"
                        value={addOns.specialRequest}
                        onChange={handleChange}
                        placeholder="Let us know if you have any other requests..."
                        className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:border-green-600 h-24"
                    ></textarea>
                </div>

                {/* Navigation */}
                <div className="flex justify-between mt-6">
                    <button
                        onClick={() => navigate(-1)}
                        className="px-6 py-2 border border-gray-400 rounded-lg hover:bg-gray-100 transition"
                    >
                        Back
                    </button>
                    <button
                        onClick={handleProceed}
                        className="px-8 py-2 bg-green-800 text-white font-semibold rounded-lg hover:bg-green-900 transition"
                    >
                        PROCEED TO PAYMENT
                    </button>
                </div>
            </div>
        </section>
    );
};

export default AddOns;
