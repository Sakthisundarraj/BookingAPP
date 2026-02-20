import React from "react";
import { Link } from "react-router-dom";
import logo from "/assets/home__logo--white.png";
import { Facebook, Instagram, Twitter, MapPin, Phone, Mail, Heart } from "lucide-react";
import useContent from "../hooks/useContent";

const Footer = () => {
    const { content: contactInfo } = useContent("contact", {
        phone: "+91 99019 12345",
        email: "bookings@baannimbus.com",
        address: "Baan Nimbus, 123 Malnad Road,\nChikkamagaluru, Karnataka, 577101"
    });

    const { content: footerInfo } = useContent("footer", {
        copyrightText: `© ${new Date().getFullYear()} Baan Nimbus. All rights reserved.`,
        facebook: "#",
        instagram: "#",
        twitter: "#"
    });

    return (
        <footer className="bg-[#1a3c34] text-white pt-16 pb-8 px-6 md:px-16 mt-auto">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between gap-12">

                {/* Brand Section */}
                <div className="md:w-1/3 space-y-6">
                    <Link to="/" className="inline-block">
                        <img
                            src={logo}
                            alt="Baan Nimbus Logo"
                            className="h-16 md:h-20 object-contain saturate-0 brightness-200"
                        />
                    </Link>
                    <p className="text-gray-300 text-sm leading-relaxed max-w-sm">
                        Escape to your own village square. Experience the perfect blend of traditional Malnad charm and modern luxury in the heart of nature.
                    </p>
                    <div className="flex gap-4">
                        {footerInfo.instagram && <SocialIcon Icon={Instagram} href={footerInfo.instagram} />}
                        {footerInfo.facebook && <SocialIcon Icon={Facebook} href={footerInfo.facebook} />}
                        {footerInfo.twitter && <SocialIcon Icon={Twitter} href={footerInfo.twitter} />}
                    </div>
                </div>

                {/* Quick Links */}
                <div className="md:w-1/4 space-y-4">
                    <h3 className="text-lg font-bold text-green-400">Quick Links</h3>
                    <ul className="space-y-2 text-gray-300">
                        <li><Link to="/" className="hover:text-white transition">Home</Link></li>
                        <li><Link to="/rooms" className="hover:text-white transition">Rooms</Link></li>
                        <li><Link to="/contact" className="hover:text-white transition">Contact Us</Link></li>
                        <li><Link to="/profile" className="hover:text-white transition">My Account</Link></li>
                    </ul>
                </div>

                {/* Contact Info */}
                <div className="md:w-1/3 space-y-4">
                    <h3 className="text-lg font-bold text-green-400">Contact Us</h3>
                    <div className="space-y-3 text-gray-300">
                        <div className="flex items-start gap-3">
                            <MapPin className="text-green-400 mt-1 flex-shrink-0" size={18} />
                            <p className="text-sm whitespace-pre-wrap">{contactInfo.address}</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <Phone className="text-green-400 flex-shrink-0" size={18} />
                            <p className="text-sm">{contactInfo.phone}</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <Mail className="text-green-400 flex-shrink-0" size={18} />
                            <p className="text-sm">{contactInfo.email}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Copyright */}
            <div className="border-t border-gray-700 mt-12 pt-8 text-center text-gray-400 text-xs">
                <p className="flex items-center justify-center gap-1">
                    {footerInfo.copyrightText}
                    <span className="hidden md:inline">| Made with <Heart size={12} className="text-red-500 inline" /> for Nature Lovers.</span>
                </p>
            </div>
        </footer>
    );
};

const SocialIcon = ({ Icon, href }) => (
    <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-green-600 hover:scale-110 transition-all duration-300 text-white"
    >
        <Icon size={18} />
    </a>
)

export default Footer;
