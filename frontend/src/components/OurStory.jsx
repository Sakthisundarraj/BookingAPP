import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const OurStory = () => {
    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
            {/* Hero Section */}
            <section className="relative h-[60vh] bg-[#1a3c34] overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-black/20"></div>
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="relative z-10 h-full flex flex-col items-center justify-center text-white px-6"
                >
                    <h1 className="text-5xl md:text-7xl font-bold mb-4 text-center">Our Story</h1>
                    <p className="text-xl md:text-2xl text-white/90 max-w-3xl text-center">
                        A journey of reconnecting with nature
                    </p>
                </motion.div>
            </section>

            {/* Story Section */}
            <section className="py-20 px-6">
                <div className="max-w-6xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20">
                        {/* Image */}
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8 }}
                            className="relative"
                        >
                            <div className="absolute -top-6 -left-6 w-full h-full bg-[#1a3c34]/10 rounded-3xl"></div>
                            <img
                                src="/assets/ourstory__1.jpg"
                                alt="Our Story"
                                className="relative rounded-3xl shadow-2xl w-full h-[500px] object-cover"
                            />
                            {/* Decorative Snail */}
                            <div className="absolute -bottom-8 -right-8 opacity-20">
                                <svg width="67" height="40" viewBox="0 0 67 40" fill="none">
                                    <circle cx="20" cy="20" r="18" fill="#1a3c34" />
                                    <path d="M38 20Q45 15 52 20Q59 25 67 20" stroke="#1a3c34" strokeWidth="3" fill="none" />
                                </svg>
                            </div>
                        </motion.div>

                        {/* Content */}
                        <motion.div
                            initial={{ opacity: 0, x: 50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8 }}
                        >
                            <h2 className="text-4xl md:text-5xl font-bold text-[#1a3c34] mb-6">
                                The Village Square
                            </h2>
                            <div className="space-y-4 text-gray-700 text-lg leading-relaxed">
                                <p>
                                    It is around a village square where blooming Frangipani,
                                    Bougainvilleas, ferns cast soft shadows. This court is defined
                                    by the Jaili or verandahs which feature carefully arranged thick
                                    wooden furniture and earthy surfaces.
                                </p>
                                <p>
                                    This place would have been impossible without the local workman
                                    and support. The quaint and the lazy verandah overlooks swimming
                                    pool which reflects the sky.
                                </p>
                            </div>
                        </motion.div>
                    </div>

                    {/* Garden Section */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        {/* Content - Order reversed on desktop */}
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8 }}
                            className="lg:order-1"
                        >
                            <h2 className="text-4xl md:text-5xl font-bold text-[#1a3c34] mb-6">
                                Our Garden
                            </h2>
                            <div className="space-y-4 text-gray-700 text-lg leading-relaxed">
                                <p>
                                    The garden features multiple species of plants and fauna, which
                                    includes a lot of migratory birds. It is curated in an Asian
                                    style, with its fluid transition between unrestricted
                                    environments, is emblematic of eclectic Malnad.
                                </p>
                            </div>
                        </motion.div>

                        {/* Image */}
                        <motion.div
                            initial={{ opacity: 0, x: 50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8 }}
                            className="relative lg:order-2"
                        >
                            <div className="absolute -top-6 -right-6 w-full h-full bg-[#1a3c34]/10 rounded-3xl"></div>
                            <img
                                src="/assets/ourstory__2.jpg"
                                alt="Our Garden"
                                className="relative rounded-3xl shadow-2xl w-full h-[500px] object-cover"
                            />
                            {/* Decorative Birds */}
                            <div className="absolute -top-12 -left-8 opacity-20">
                                <svg width="100" height="150" viewBox="0 0 100 150" fill="none">
                                    <path d="M20 30Q30 20 40 30L35 40Q30 35 25 40Z" fill="#1a3c34" />
                                    <path d="M60 80Q70 70 80 80L75 90Q70 85 65 90Z" fill="#1a3c34" />
                                </svg>
                            </div>
                            {/* Decorative Butterfly */}
                            <div className="absolute -bottom-6 right-12 opacity-30">
                                <svg width="38" height="38" viewBox="0 0 38 38" fill="none">
                                    <ellipse cx="10" cy="15" rx="8" ry="12" fill="#1a3c34" />
                                    <ellipse cx="28" cy="15" rx="8" ry="12" fill="#1a3c34" />
                                    <line x1="19" y1="0" x2="19" y2="38" stroke="#1a3c34" strokeWidth="2" />
                                </svg>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 bg-gradient-to-br from-[#1a3c34] to-[#2d5a4a] text-white">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                    className="max-w-4xl mx-auto text-center px-6"
                >
                    <p className="text-xl mb-4 text-white/90">Ready to experience it yourself?</p>
                    <h2 className="text-4xl md:text-5xl font-bold mb-8">
                        Book Your Stay with Us
                    </h2>
                    <Link
                        to="/rooms"
                        className="inline-block bg-white text-[#1a3c34] px-10 py-4 rounded-full font-bold text-lg hover:bg-gray-100 transition-all shadow-xl hover:shadow-2xl transform hover:scale-105"
                    >
                        Explore Rooms
                    </Link>
                </motion.div>
            </section>
        </div>
    );
};

export default OurStory;
