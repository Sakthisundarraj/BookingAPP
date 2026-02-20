import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { User, LogOut } from "lucide-react";
import logo from "/assets/home__logo--white.png";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const apiUrl = import.meta.env.VITE_API_URL;

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // ✅ Logout
  const handleLogout = () => {
    logout();
    alert("Logged out successfully!");
    window.dispatchEvent(new Event("auth-change")); // Keep this for Profile.jsx compatibility for now
    navigate("/");
  };

  return (
    <header className="w-full bg-[#1a3c34]/95 backdrop-blur-md shadow-md px-6 md:px-16 py-4 flex items-center justify-between relative z-50 border-b border-white/10">
      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="relative flex items-center space-x-2 cursor-pointer"
      >
        <Link to="/">
          <img
            src={logo}
            alt="Baan Nimbus Logo Shadow"
            className="absolute h-10 md:h-20 object-contain invert opacity-20 blur-sm"
          />
          <motion.img
            whileHover={{ scale: 1.05 }}
            src={logo}
            alt="Baan Nimbus Logo"
            className="relative h-10 md:h-20 object-contain"
          />
        </Link>
      </motion.div>

      {/* Desktop Nav */}
      <nav className="hidden md:flex space-x-8 text-white/90 font-medium">
        {[
          { name: "Home", to: "/" },
          { name: "Rooms", to: "/rooms" },
          { name: "About", to: "/our-story" },
          { name: "Cuisine", to: "/cuisine" },
        ].map((item, index) => (
          <motion.div
            key={item.name}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + index * 0.1 }}
          >
            {item.to === "#" ? (
              <a
                href={item.to}
                className="relative group hover:text-green-300 transition-colors duration-200"
              >
                {item.name}
                <motion.span
                  className="absolute bottom-0 left-0 w-0 h-0.5 bg-green-300 group-hover:w-full transition-all duration-300"
                />
              </a>
            ) : (
              <Link
                to={item.to}
                className="relative group hover:text-green-300 transition-colors duration-200"
              >
                {item.name}
                <motion.span
                  className="absolute bottom-0 left-0 w-0 h-0.5 bg-green-300 group-hover:w-full transition-all duration-300"
                />
              </Link>
            )}
          </motion.div>
        ))}
      </nav>

      {/* Right Section */}
      <div className="hidden md:flex items-center space-x-4">
        {user ? (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 text-white"
          >
            <div className="flex items-center gap-3 bg-white/10 px-4 py-2 rounded-full border border-white/20">
              <Link to="/profile" className="flex items-center gap-3 hover:opacity-80 transition cursor-pointer">
                {/* User Avatar */}
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  className="w-9 h-9 rounded-full bg-gradient-to-br from-green-100 to-emerald-100 overflow-hidden flex items-center justify-center ring-2 ring-green-200"
                >
                  {user.avatar ? (
                    <img
                      src={
                        user.avatar.startsWith("http")
                          ? user.avatar
                          : `${apiUrl}${user.avatar}`
                      }
                      alt={user.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="text-green-700" size={20} />
                  )}
                </motion.div>

                {/* User Name */}
                <span className="font-semibold text-white/90">{user.name}</span>
              </Link>

              {/* Logout Button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleLogout}
                className="text-red-400 hover:text-red-300 transition-colors p-1.5 rounded-lg hover:bg-white/10"
                title="Logout"
              >
                <LogOut size={18} />
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <Link to="/login">
            <motion.button
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="border-2 border-white/80 text-white font-semibold px-6 py-2 rounded-full hover:bg-white hover:text-[#1a3c34] transition-all duration-200 shadow-sm hover:shadow-md"
            >
              Login
            </motion.button>
          </Link>
        )}
      </div>

      {/* Mobile Menu Button */}
      <motion.button
        whileTap={{ scale: 0.95 }}
        className="md:hidden text-white text-2xl focus:outline-none p-2 rounded-lg hover:bg-white/10 transition-colors"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? "✕" : "☰"}
      </motion.button>

      {/* Mobile Dropdown Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="absolute top-full left-0 w-full bg-[#1a3c34]/95 backdrop-blur-md shadow-xl rounded-b-2xl md:hidden overflow-hidden z-50 border-t border-white/10"
          >
            <div className="flex flex-col items-center py-6 space-y-4 text-white font-medium">
              {[
                { name: "Home", to: "/" },
                { name: "Rooms", to: "/rooms" },
                { name: "About", to: "/our-story" },
                { name: "Cuisine", to: "/cuisine" },
              ].map((item, index) => (
                <motion.div
                  key={item.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => setMenuOpen(false)}
                  className="w-full"
                >
                  {item.to === "#" ? (
                    <a
                      href={item.to}
                      className="hover:text-green-300 transition-colors py-2 px-4 rounded-lg hover:bg-white/10 w-full text-center block"
                    >
                      {item.name}
                    </a>
                  ) : (
                    <Link
                      to={item.to}
                      className="hover:text-green-300 transition-colors py-2 px-4 rounded-lg hover:bg-white/10 w-full text-center block"
                    >
                      {item.name}
                    </Link>
                  )}
                </motion.div>
              ))}
              <hr className="w-3/4 border-white/20" />

              {user ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 bg-white/10 px-4 py-3 rounded-full justify-between"
                >
                  <Link to="/profile" className="flex items-center gap-3" onClick={() => setMenuOpen(false)}>
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center ring-2 ring-green-200">
                      {user.avatar ? (
                        <img
                          src={
                            user.avatar.startsWith("http")
                              ? user.avatar
                              : `${apiUrl}${user.avatar}`
                          }
                          alt={user.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="text-green-700" size={20} />
                      )}
                    </div>
                    <span className="font-semibold text-white">{user.name}</span>
                  </Link>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={handleLogout}
                    className="text-red-400 hover:text-red-300 transition-colors p-2 rounded-lg hover:bg-white/10"
                    title="Logout"
                  >
                    <LogOut size={18} />
                  </motion.button>
                </motion.div>
              ) : (
                <Link to="/login" onClick={() => setMenuOpen(false)}>
                  <motion.button
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileTap={{ scale: 0.95 }}
                    className="border-2 border-white/80 text-white font-semibold px-6 py-2 rounded-full hover:bg-white hover:text-[#1a3c34] transition-all duration-200"
                  >
                    Login
                  </motion.button>
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
