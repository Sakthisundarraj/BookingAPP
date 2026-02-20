import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const apiUrl = import.meta.env.VITE_API_URL;

const Login = () => {
  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Redirect if already logged in
  React.useEffect(() => {
    const token = localStorage.getItem("adminToken");
    const adminStr = localStorage.getItem("admin");
    
    if (token && adminStr) {
      try {
        const admin = JSON.parse(adminStr);
        if (admin && (admin.role === "admin" || admin.role === "superadmin")) {
          navigate("/dashboard", { replace: true });
        }
      } catch (e) {
        // Invalid admin data, clear it
        localStorage.removeItem("adminToken");
        localStorage.removeItem("admin");
        localStorage.removeItem("isAdmin");
      }
    }
  }, [navigate]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMsg("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");

    try {
      const res = await axios.post(
        `${apiUrl}/api/admincheck/login`,
        form
      );

      // Debug: Log the full response
      console.log("Full login response:", res);
      console.log("Response data:", res.data);
      console.log("Response status:", res.status);

      // Check if response is successful
      if (res.status === 200 && res.data) {
        // Extract token and admin from response - handle different response structures
        let token = res.data.token;
        let admin = res.data.admin;
        
        // If token/admin not at top level, check nested structure
        if (!token && res.data.data) {
          token = res.data.data.token;
          admin = res.data.data.admin;
        }
        
        // If still not found, check if response is wrapped differently
        if (!token && res.data.response) {
          token = res.data.response.token;
          admin = res.data.response.admin;
        }

        console.log("Extracted token:", token ? "Present" : "Missing");
        console.log("Extracted admin:", admin ? "Present" : "Missing");
        console.log("Full response structure:", JSON.stringify(res.data, null, 2));

        if (token && admin) {
          // Clear any old cache data first
          localStorage.removeItem("adminToken");
          localStorage.removeItem("admin");
          localStorage.removeItem("isAdmin");

          // Store new token and admin data
          localStorage.setItem("adminToken", token);
          localStorage.setItem("admin", JSON.stringify(admin));
          localStorage.setItem("isAdmin", "true");

          // Verify storage
          const storedToken = localStorage.getItem("adminToken");
          const storedAdmin = localStorage.getItem("admin");
          console.log("Stored token:", storedToken ? "Success" : "Failed");
          console.log("Stored admin:", storedAdmin ? "Success" : "Failed");

          setMsg("Login successful! Redirecting...");

          // Navigate to dashboard after successful login
          setTimeout(() => {
            // Use window.location for hard redirect to clear cache
            window.location.href = "/admin/dashboard";
          }, 500);
        } else {
          // More detailed error logging
          console.error("Missing token or admin:", {
            hasToken: !!token,
            hasAdmin: !!admin,
            tokenValue: token,
            adminValue: admin,
            responseData: res.data,
            responseKeys: Object.keys(res.data || {})
          });
          
          // Show more helpful error message
          if (res.data.message && res.data.message.includes("successful")) {
            setMsg("Login successful but server response is missing token or admin data. Please check console and contact support.");
          } else {
            setMsg(`Login failed: ${!token ? "Missing token" : "Missing admin data"}. Please check console for details.`);
          }
        }
      } else {
        console.error("Unexpected response format:", res);
        setMsg("Login failed: Unexpected response format. Please try again.");
      }

    } catch (err) {
      console.error("Login error:", err);
      console.error("Error response:", err.response);
      console.error("Error message:", err.message);
      
      if (err.response) {
        // Server responded with error
        setMsg(err.response.data?.message || `Login failed: ${err.response.status} ${err.response.statusText}`);
      } else if (err.request) {
        // Request made but no response
        setMsg("Login failed: No response from server. Please check your connection.");
      } else {
        // Error setting up request
        setMsg(`Login failed: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-green-50 via-white to-emerald-50">
      <div className="bg-white shadow-2xl rounded-3xl w-full max-w-md p-8 md:p-10 border border-gray-100">
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-green-600 to-emerald-600 rounded-2xl mb-4 shadow-lg">
            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Admin Login
        </h1>
          <p className="text-gray-500 text-sm">
            Welcome back! Please sign in to continue
          </p>
        </div>

        {/* Message Alert */}
        {msg && (
          <div
            className={`mb-6 p-4 rounded-xl ${
              msg.includes("successful")
                ? "bg-green-50 border border-green-200 text-green-700"
                : "bg-red-50 border border-red-200 text-red-700"
            }`}
          >
            <p className="text-sm font-medium text-center">{msg}</p>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Username Field */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Username
            </label>
            <div className="relative">
              <svg
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
          <input
            type="text"
            name="username"
                placeholder="Enter your username"
            value={form.username}
            onChange={handleChange}
                className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all duration-200 bg-gray-50 hover:bg-white"
            required
          />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Password
            </label>
            <div className="relative">
              <svg
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
          <input
            type="password"
            name="password"
                placeholder="Enter your password"
            value={form.password}
            onChange={handleChange}
                className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all duration-200 bg-gray-50 hover:bg-white"
            required
          />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3.5 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Logging in...</span>
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                </svg>
                <span>Sign In</span>
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500">
            Secure admin access portal
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
