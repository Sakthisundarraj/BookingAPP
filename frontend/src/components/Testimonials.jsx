import React from 'react';
import { motion } from 'framer-motion';

const Testimonials = () => {
    const testimonials = [
        {
            text: "Love the greenery and tranquillity of this beautifully curated homestay with exceptional hospitality. We loved the attention to details in bringing the whole experience together!",
            author: "Vinay",
            highlight: true
        },
        {
            text: "The best part of the place is, the people who made it. George and Tukie are so humble and great people. Handmade Indian food served with so much love will be humbled always.",
            author: "Ginny & Deepak",
            highlight: false
        },
        {
            text: "We were spell bound by the aura of Baan Nimbus. The architectural designs are exceptional, takes you to a different world. It is one of the best places that we have ever visited.",
            author: "Sachin & Angitha",
            highlight: true
        }
    ];

    return (
        <section className="relative py-20 bg-gradient-to-b from-white to-gray-50 overflow-hidden">
            {/* Decorative Plant Illustrations */}
            <div className="absolute top-10 left-10 opacity-10">
                <svg width="80" height="120" viewBox="0 0 80 120" fill="none">
                    <path d="M40 0C40 20 30 40 20 60C30 80 40 100 40 120" stroke="#1a3c34" strokeWidth="2" />
                    <ellipse cx="15" cy="30" rx="8" ry="12" fill="#1a3c34" />
                    <ellipse cx="25" cy="50" rx="10" ry="15" fill="#1a3c34" />
                    <ellipse cx="35" cy="70" rx="8" ry="12" fill="#1a3c34" />
                </svg>
            </div>
            <div className="absolute top-20 right-10 opacity-10">
                <svg width="80" height="120" viewBox="0 0 80 120" fill="none">
                    <path d="M40 0C40 20 50 40 60 60C50 80 40 100 40 120" stroke="#1a3c34" strokeWidth="2" />
                    <ellipse cx="65" cy="30" rx="8" ry="12" fill="#1a3c34" />
                    <ellipse cx="55" cy="50" rx="10" ry="15" fill="#1a3c34" />
                    <ellipse cx="45" cy="70" rx="8" ry="12" fill="#1a3c34" />
                </svg>
            </div>
            <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 opacity-10">
                <svg width="80" height="120" viewBox="0 0 80 120" fill="none">
                    <path d="M40 0C40 20 30 40 20 60C30 80 40 100 40 120" stroke="#1a3c34" strokeWidth="2" />
                    <ellipse cx="15" cy="30" rx="8" ry="12" fill="#1a3c34" />
                    <ellipse cx="25" cy="50" rx="10" ry="15" fill="#1a3c34" />
                </svg>
            </div>

            <div className="max-w-7xl mx-auto px-6">
                {/* Heading */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-16"
                >
                    <h2 className="text-4xl md:text-5xl font-bold text-[#1a3c34] mb-4">
                        With love, from our guests
                    </h2>
                </motion.div>

                {/* Testimonials Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                    {testimonials.map((testimonial, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: index * 0.2 }}
                            className={`p-8 rounded-3xl shadow-lg ${testimonial.highlight
                                    ? 'bg-gradient-to-br from-[#1a3c34] to-[#2d5a4a] text-white'
                                    : 'bg-white text-gray-800'
                                }`}
                        >
                            <p className={`text-lg leading-relaxed mb-6 ${testimonial.highlight ? 'text-white/90' : 'text-gray-600'
                                }`}>
                                "{testimonial.text}"
                            </p>
                            <p className={`font-bold text-sm tracking-wider ${testimonial.highlight ? 'text-white' : 'text-[#1a3c34]'
                                }`}>
                                — {testimonial.author}
                            </p>
                        </motion.div>
                    ))}
                </div>

                {/* Social Media Links */}
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.6 }}
                    className="text-center"
                >
                    <p className="text-gray-600 mb-4 text-sm uppercase tracking-widest font-semibold">
                        More on
                    </p>
                    <div className="flex justify-center gap-6">
                        <motion.a
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            target="_blank"
                            rel="noopener noreferrer"
                            href="https://www.facebook.com/BaanNimbus/"
                            className="w-12 h-12 bg-[#1a3c34] rounded-full flex items-center justify-center text-white hover:bg-[#2d5a4a] transition-colors shadow-lg"
                        >
                            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                            </svg>
                        </motion.a>
                        <motion.a
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            target="_blank"
                            rel="noopener noreferrer"
                            href="https://www.instagram.com/baan_nimbus/"
                            className="w-12 h-12 bg-gradient-to-br from-purple-600 via-pink-600 to-orange-500 rounded-full flex items-center justify-center text-white hover:shadow-xl transition-shadow shadow-lg"
                        >
                            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                            </svg>
                        </motion.a>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default Testimonials;
