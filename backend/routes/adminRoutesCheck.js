
import express from "express";
import jwt from "jsonwebtoken";

const router = express.Router();

import Admin from "../models/Admincheck.js";

// Helper to create JWT token
const createToken = (admin) => {
  return jwt.sign(
    { id: admin._id, username: admin.username, role: "admin" },
    process.env.JWT_SECRET || "your-secret-key-change-in-production",
    { expiresIn: "7d" }
  );
};

// POST /api/admincheck/login
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required" });
    }

    // Find admin in DB
    const admin = await Admin.findOne({ username });

    if (!admin) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    // Compare plain password
    if (admin.password !== password) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    // Create JWT token
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not set in environment variables!");
      return res.status(500).json({ 
        message: "Server configuration error: JWT_SECRET missing" 
      });
    }

    let token;
    try {
      token = createToken(admin);
      console.log("Token created successfully, length:", token ? token.length : 0);
    } catch (tokenError) {
      console.error("Error creating token:", tokenError);
      return res.status(500).json({ 
        message: "Error creating authentication token",
        error: process.env.NODE_ENV === "development" ? tokenError.message : undefined
      });
    }

    // Prepare admin data
    const adminData = {
      id: admin._id,
      username: admin.username,
      name: admin.name || admin.username,
      role: "admin",
      avatar: admin.avatar || "",
    };

    // Verify token was created
    if (!token) {
      console.error("❌ Token is null or undefined after creation!");
      return res.status(500).json({ 
        message: "Error: Token creation failed",
        error: "Token is null"
      });
    }

    // Verify admin data
    if (!adminData || !adminData.id) {
      console.error("❌ Admin data is invalid:", adminData);
      return res.status(500).json({ 
        message: "Error: Admin data is invalid"
      });
    }

    console.log("✅ Returning login response with token and admin data");
    console.log("   Token length:", token.length);
    console.log("   Admin ID:", adminData.id);
    console.log("   Admin username:", adminData.username);

    // Return token and admin data
    const response = {
      message: "Login successful",
      token,
      admin: adminData,
    };

    console.log("📤 Sending response:", JSON.stringify({
      message: response.message,
      hasToken: !!response.token,
      hasAdmin: !!response.admin,
      adminId: response.admin?.id
    }));

    return res.json(response);

  } catch (err) {
    console.error("Admin login error:", err);
    return res.status(500).json({
      message: "Server error",
      error: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }
});

export default router;
