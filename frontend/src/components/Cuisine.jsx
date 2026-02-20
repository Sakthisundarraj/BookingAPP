import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Coffee, Leaf, UtensilsCrossed } from 'lucide-react';

const Cuisine = () => {
    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
            {/* Hero Section */}
            <section className="relative py-20 bg-gradient-to-br from-[#1a3c34] to-[#2d5a4a] text-white">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="max-w-7xl mx-auto px-6 text-center"
                >
                    <UtensilsCrossed className="w-16 h-16 mx-auto mb-6 text-green-200" />
                    <h1 className="text-5xl md:text-7xl font-bold mb-4">Cuisine</h1>
                    <p className="text-xl text-white/90 max-w-2xl mx-auto">
                        Experience authentic flavors from Malnad and Thailand
                    </p>
                </motion.div>
            </section>

            {/* Cuisine Types Section */}
            <section className="py-20 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        {/* Malnad Cuisine */}
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8 }}
                            className="relative group"
                        >
                            <div className="relative h-[400px] rounded-3xl overflow-hidden shadow-2xl mb-6">
                                <img
                                    src="/assets/malnad-400x400.jpg"
                                    alt="Malnad Cuisine"
                                    className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"></div>
                                <div className="absolute bottom-0 left-0 right-0 p-8">
                                    <h2 className="text-4xl font-bold text-white mb-2">Malnad</h2>
                                </div>
                            </div>
                            <div className="bg-white p-8 rounded-3xl shadow-lg">
                                <div className="flex items-center gap-3 mb-4">
                                    <Leaf className="w-6 h-6 text-[#1a3c34]" />
                                    <h3 className="text-xl font-bold text-[#1a3c34]">Authentic Home Cooked</h3>
                                </div>
                                <p className="text-gray-700 leading-relaxed">
                                    Since we are located in the heart of Malnad area, we serve local
                                    authentic home cooked Malnad food. Malnad cuisines are one of the
                                    oldest surviving cuisines in India and they mostly comprise of
                                    vegetarian dishes.
                                </p>
                            </div>
                        </motion.div>

                        {/* Thai Cuisine */}
                        <motion.div
                            initial={{ opacity: 0, x: 50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8 }}
                            className="relative group"
                        >
                            <div className="relative h-[400px] rounded-3xl overflow-hidden shadow-2xl mb-6">
                                <img
                                    src="/assets/thai-400x400.jpg"
                                    alt="Thai Cuisine"
                                    className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"></div>
                                <div className="absolute bottom-0 left-0 right-0 p-8">
                                    <h2 className="text-4xl font-bold text-white mb-2">Thai</h2>
                                </div>
                            </div>
                            <div className="bg-white p-8 rounded-3xl shadow-lg">
                                <div className="flex items-center gap-3 mb-4">
                                    <UtensilsCrossed className="w-6 h-6 text-[#1a3c34]" />
                                    <h3 className="text-xl font-bold text-[#1a3c34]">Authentic Thai Flavors</h3>
                                </div>
                                <p className="text-gray-700 leading-relaxed">
                                    Our host is from Thailand, and she has been cooking authentic and
                                    delicious Thai treats for our guests. Come enjoy the unique blend
                                    of spicy, sour and sweet flavours. Thai food is world renowned for
                                    its history and culture.
                                </p>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Coffee Section */}
            <section className="relative py-20 bg-gradient-to-br from-[#1a3c34] to-[#2d5a4a] overflow-hidden">
                {/* Decorative Plant Illustration */}
                <div className="absolute top-10 right-10 opacity-10">
                    <svg width="150" height="200" viewBox="0 0 150 200" fill="none">
                        <path d="M75 0C75 40 60 80 40 120C60 160 75 200 75 200" stroke="white" strokeWidth="3" />
                        <ellipse cx="30" cy="60" rx="15" ry="25" fill="white" />
                        <ellipse cx="50" cy="100" rx="20" ry="30" fill="white" />
                        <ellipse cx="70" cy="140" rx="15" ry="25" fill="white" />
                    </svg>
                </div>

                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        {/* Content */}
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8 }}
                            className="text-white relative z-10"
                        >
                            <Coffee className="w-16 h-16 mb-6 text-green-200" />
                            <h2 className="text-5xl md:text-6xl font-bold mb-6">Coffee</h2>
                            <p className="text-xl leading-relaxed mb-8 text-white/90">
                                We take our coffee very seriously.<br />
                                It is available fresh from our estate, filtered<br />
                                and prepared in the original Malnad style.
                            </p>
                            <Link
                                to="/gallery"
                                className="inline-flex items-center gap-2 text-lg font-semibold text-white hover:text-green-200 transition-colors group"
                            >
                                See more in our gallery
                                <span className="transform group-hover:translate-x-2 transition-transform">→</span>
                            </Link>
                        </motion.div>

                        {/* Coffee Image */}
                        <motion.div
                            initial={{ opacity: 0, x: 50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8 }}
                            className="relative"
                        >
                            <div className="absolute -top-6 -right-6 w-full h-full bg-white/10 rounded-3xl"></div>
                            <img
                                src="/assets/coffee370x536.jpg"
                                alt="Fresh Coffee"
                                className="relative rounded-3xl shadow-2xl w-full h-[536px] object-cover"
                            />
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 bg-white">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                    className="max-w-4xl mx-auto text-center px-6"
                >
                    <p className="text-gray-600 mb-4 text-lg">Know the room you're looking for?</p>
                    <h2 className="text-4xl md:text-5xl font-bold text-[#1a3c34] mb-8">
                        Book a room with us
                    </h2>
                    <Link
                        to="/rooms"
                        className="inline-block bg-gradient-to-r from-[#1a3c34] to-[#2d5a4a] text-white px-12 py-4 rounded-full font-bold text-lg hover:shadow-2xl transition-all transform hover:scale-105"
                    >
                        Let's go
                    </Link>
                </motion.div>
            </section>
        </div>
    );
};

export default Cuisine;
