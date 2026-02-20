import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Users,
  MessageSquare,
  List,
  BarChart3,
  Settings,
  LogOut,
  HelpCircle,
  BookOpen,
  Menu,
  X,
} from "lucide-react";

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setIsOpen(true); // Always open on desktop
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const topMenu = [
    { name: "Dashboard", icon: <BarChart3 />, path: "/dashboard" },
    { name: "Bookings", icon: <BookOpen />, path: "/booking" },
    { name: "Calendar", icon: <Calendar />, path: "/calendar" },
    { name: "Guests", icon: <Users />, path: "/guests" },
    { name: "Message", icon: <MessageSquare />, path: "/messages" },
    { name: "Listing", icon: <List />, path: "/listing" },
  ];

  const bottomMenu = [
    { name: "Sign Out", icon: <LogOut />, path: "/logout" },
    { name: "Help", icon: <HelpCircle />, path: "/help" },
  ];

  return (
    <>
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 w-full bg-white border-b shadow-sm z-50 flex items-center justify-between px-4 py-3">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </motion.button>
      </div>

      {/* Overlay for mobile */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm md:hidden z-30"
            onClick={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{
          x: isMobile ? (isOpen ? 0 : "-100%") : 0,
        }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="fixed top-0 left-0 z-40 h-screen w-64 bg-gradient-to-b from-white to-gray-50 border-r border-gray-200 shadow-xl flex flex-col justify-between overflow-hidden"
      >
        {/* Logo Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="relative flex items-center justify-center mt-16 md:mt-6 mb-8 space-x-2 px-4"
        >
          <div className="relative">
            <img
              src="/assets/home__logo--white.png"
              alt="Baan Nimbus Logo Shadow"
              className="absolute h-12 md:h-16 object-contain invert opacity-20 blur-sm"
            />
            <img
              src="/assets/home__logo--white.png"
              alt="Baan Nimbus Logo"
              className="relative h-12 md:h-16 object-contain"
            />
          </div>
        </motion.div>

        {/* Top Menu */}
        <nav className="flex-1 px-4 space-y-2 overflow-y-auto scrollbar-thin scrollbar-thumb-green-200 scrollbar-track-transparent">
          {topMenu.map((item, index) => {
            const isActive =
              location.pathname === item.path ||
              (item.path === "/" && location.pathname === "/bookings");
            return (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + index * 0.05 }}
              >
                <Link
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={`group relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive
                    ? "bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg shadow-green-200"
                    : "text-gray-700 hover:bg-green-50 hover:text-green-700"
                    }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl"
                      initial={false}
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                  <span className={`relative z-10 w-5 h-5 ${isActive ? "text-white" : "text-gray-600 group-hover:text-green-600"}`}>
                    {item.icon}
                  </span>
                  <span className={`relative z-10 font-medium ${isActive ? "text-white" : ""}`}>
                    {item.name}
                  </span>
                </Link>
              </motion.div>
            );
          })}
        </nav>

        {/* Bottom Menu */}
        <div className="border-t border-gray-200 p-4 space-y-2 bg-white/50">
          {bottomMenu.map((item, index) => (
            <motion.div
              key={item.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.05 }}
            >
              <Link
                to={item.path}
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-100 hover:text-green-700 transition-all duration-200 group"
              >
                <span className="w-5 h-5 text-gray-600 group-hover:text-green-600 transition-colors">
                  {item.icon}
                </span>
                <span className="font-medium">{item.name}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.aside>
    </>
  );
};

export default Sidebar;
