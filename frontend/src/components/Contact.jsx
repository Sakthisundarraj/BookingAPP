import React, { useState } from "react";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { motion } from "framer-motion";
import useContent from "../hooks/useContent";

const Contact = () => {
    const [formData, setFormData] = useState({ name: "", email: "", message: "" });
    const [submitted, setSubmitted] = useState(false);

    // Fetch dynamic content
    const { content } = useContent("contact", {
        phone: "+91 99019 12345",
        email: "bookings@baannimbus.com",
        address: "Baan Nimbus, Malnad Region,\nKarnataka, India"
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        setTimeout(() => setSubmitted(true), 1000); // Simulate API call
    };

    return (
        <section className="min-h-screen pt-24 px-4 pb-10 bg-gray-50 flex flex-col items-center">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl w-full text-center mb-12"
            >
                <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">Get in Touch</h1>
                <p className="text-gray-500 text-lg">We'd love to hear from you. Reach out for bookings, queries, or just to say hello.</p>
            </motion.div>

            <div className="flex flex-col md:flex-row gap-8 max-w-6xl w-full">

                {/* Contact Info */}
                <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="w-full md:w-1/3 space-y-6"
                >
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                        <div className="p-3 bg-green-100 rounded-full text-green-700"><Phone size={24} /></div>
                        <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wider font-bold">Phone</p>
                            <p className="text-gray-800 font-medium whitespace-pre-wrap">{content.phone}</p>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                        <div className="p-3 bg-green-100 rounded-full text-green-700"><Mail size={24} /></div>
                        <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wider font-bold">Email</p>
                            <p className="text-gray-800 font-medium whitespace-pre-wrap">{content.email}</p>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                        <div className="p-3 bg-green-100 rounded-full text-green-700"><MapPin size={24} /></div>
                        <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wider font-bold">Address</p>
                            <p className="text-gray-800 font-medium whitespace-pre-wrap">{content.address}</p>
                        </div>
                    </div>
                </motion.div>

                {/* Contact Form */}
                <motion.div
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                    className="w-full md:w-2/3 bg-white rounded-3xl shadow-lg border border-gray-100 p-8"
                >
                    {submitted ? (
                        <div className="h-full flex flex-col items-center justify-center text-center py-10">
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-green-600 mb-4">
                                <Send size={32} />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-800 mb-2">Message Sent!</h3>
                            <p className="text-gray-500">Thank you for contacting us. We will get back to you shortly.</p>
                            <button onClick={() => setSubmitted(false)} className="mt-6 text-green-700 font-medium hover:underline">Send another message</button>
                        </div>
                    ) : (
                        <>
                            <h2 className="text-2xl font-bold text-gray-800 mb-6">Send us a Message</h2>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-sm font-medium text-gray-700">Name</label>
                                        <input
                                            type="text"
                                            required
                                            className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-100 focus:border-green-500 outline-none transition"
                                            placeholder="Your Full Name"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-sm font-medium text-gray-700">Email</label>
                                        <input
                                            type="email"
                                            required
                                            className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-100 focus:border-green-500 outline-none transition"
                                            placeholder="your@email.com"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-gray-700">Message</label>
                                    <textarea
                                        rows="5"
                                        required
                                        className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-100 focus:border-green-500 outline-none transition resize-none"
                                        placeholder="How can we help you?"
                                        value={formData.message}
                                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                    ></textarea>
                                </div>

                                <button className="w-full bg-gradient-to-r from-green-700 to-emerald-700 text-white font-bold py-3.5 rounded-xl hover:shadow-lg transition transform hover:-translate-y-1">
                                    Send Message
                                </button>
                            </form>
                        </>
                    )}
                </motion.div>

            </div>
        </section>
    );
};

export default Contact;
