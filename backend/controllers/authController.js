// controllers/authController.js
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import bcrypt from "bcryptjs";

import { OAuth2Client } from "google-auth-library";

// const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const createToken = (user) => {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

// ✅ REGISTER USER WITH AVATAR
export const register = async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: "Missing fields" });

    const avatar = req.file ? `/uploads/avatars/${req.file.filename}` : "";

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: "Email already exists" });

    // ⚠ You are storing password in plain text — kept as-is because you requested "no replacement"
    const user = new User({
      name,
      email,
      phone,
      role: role || "guest",
      password_hash: password,
      avatar,
    });

    await user.save();
    const token = createToken(user);

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// check email exist or not
export const checkemail = async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });
  res.json({ exists: !!user });
};

// LOGIN
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ message: "Invalid credentials" });

    const token = createToken(user);
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// DELETE USER
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ message: "User deleted successfully" });
  } catch (err) {
    console.error("Delete user error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const googleLogin = async (req, res) => {
  try {
    const CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "680881245710-3m1adkctj57tjhsmsvqnq1q2b2j07d2b.apps.googleusercontent.com";
    const JWT_SECRET = process.env.JWT_SECRET;

    // Check for required environment variables
    if (!JWT_SECRET) {
      console.error("❌ JWT_SECRET is not set in environment variables");
      return res.status(500).json({ 
        message: "Server configuration error: JWT_SECRET is missing",
        error: "Please set JWT_SECRET in backend/.env file"
      });
    }

    if (!CLIENT_ID || CLIENT_ID === "your_google_client_id") {
      console.error("❌ GOOGLE_CLIENT_ID is not properly configured");
      return res.status(500).json({ 
        message: "Server configuration error: GOOGLE_CLIENT_ID is missing or invalid",
        error: "Please set GOOGLE_CLIENT_ID in backend/.env file"
      });
    }

    const client = new OAuth2Client(CLIENT_ID);
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ message: "Token is required" });
    }

    // Verify Google token
    let ticket;
    let payload;
    try {
      console.log("🔍 [Google Login] Starting token verification");
      console.log("   Backend CLIENT_ID:", CLIENT_ID.substring(0, 40) + "...");
      console.log("   Token length:", token.length);
      console.log("   Token preview:", token.substring(0, 50) + "...");
      
      ticket = await client.verifyIdToken({
        idToken: token,
        audience: CLIENT_ID,
      });
      
      payload = ticket.getPayload();
      console.log("✅ [Google Login] Token verified successfully");
      console.log("   Token audience (aud):", payload?.aud);
      console.log("   Expected audience:", CLIENT_ID);
      console.log("   User email:", payload?.email);
      console.log("   User name:", payload?.name);
      
      // Check if audience matches
      if (payload?.aud && payload.aud !== CLIENT_ID) {
        console.error("❌ [Google Login] AUDIENCE MISMATCH!");
        console.error("   Token was issued for Client ID:", payload.aud);
        console.error("   Backend expects Client ID:", CLIENT_ID);
        console.error("   This means frontend is using a different Google Client ID");
        console.error("   Frontend build might be outdated or using wrong Client ID");
        return res.status(401).json({ 
          message: "Client ID mismatch",
          error: `Token was issued for ${payload.aud} but backend expects ${CLIENT_ID}. Frontend and backend Client IDs must match.`,
          tokenAudience: payload.aud,
          expectedAudience: CLIENT_ID
        });
      }
    } catch (verifyErr) {
      console.error("❌ [Google Login] Token verification failed");
      console.error("   Error message:", verifyErr.message);
      console.error("   Error name:", verifyErr.name);
      console.error("   Error stack:", verifyErr.stack);
      
      // More detailed error for audience mismatch
      if (verifyErr.message.includes("Wrong recipient") || 
          verifyErr.message.includes("audience") || 
          verifyErr.message.includes("requiredAudience")) {
        console.error("   ⚠️  CLIENT_ID MISMATCH DETECTED!");
        console.error("   Frontend is using a different Client ID than backend");
        console.error("   Backend CLIENT_ID:", CLIENT_ID);
        console.error("   Solution:");
        console.error("   1. Ensure frontend/.env has: VITE_GOOGLE_CLIENT_ID=" + CLIENT_ID);
        console.error("   2. Rebuild frontend: cd frontend && npm run build");
        console.error("   3. Verify Client ID in build: grep -r \"" + CLIENT_ID.substring(0, 20) + "\" frontend/dist/");
        
        return res.status(401).json({ 
          message: "Client ID mismatch",
          error: "Frontend and backend are using different Google Client IDs. Frontend must be rebuilt with the correct Client ID.",
          backendClientId: CLIENT_ID,
          hint: "Check frontend/.env VITE_GOOGLE_CLIENT_ID matches backend/.env GOOGLE_CLIENT_ID, then rebuild frontend"
        });
      }
      
      return res.status(401).json({ 
        message: "Invalid Google token",
        error: verifyErr.message,
        errorType: verifyErr.name
      });
    }

    // payload is already set inside the try block (line 149)
    // If we reach here, payload is valid
    if (!payload) {
      return res.status(401).json({ message: "Failed to get user info from Google token" });
    }

    const { sub: googleId, email, name, picture: avatar } = payload;

    if (!email) {
      return res.status(400).json({ message: "Email not provided by Google" });
    }

    // Find or create user
    let user;
    try {
      user = await User.findOne({ email });

      if (!user) {
        user = await User.create({
          name: name || "No Name",
          email,
          phone: undefined, // 🟢 Fix: Use undefined to skip unique constraints on empty strings
          role: "guest",
          password_hash: googleId,
          avatar: avatar || "",
        });
      }
    } catch (dbErr) {
      console.error("Database error during Google login:", dbErr.message);
      return res.status(500).json({ 
        message: "Database error",
        error: process.env.NODE_ENV === "development" ? dbErr.message : "Failed to save user data"
      });
    }

    // Generate JWT token
    let jwtToken;
    try {
      jwtToken = jwt.sign(
        { id: user._id, role: user.role },
        JWT_SECRET,
        { expiresIn: "7d" }
      );
    } catch (jwtErr) {
      console.error("JWT signing error:", jwtErr.message);
      return res.status(500).json({ 
        message: "Failed to generate authentication token",
        error: "JWT_SECRET may be invalid"
      });
    }

    res.status(200).json({
      token: jwtToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        role: user.role,
        avatar: user.avatar,
      },
    });
  } catch (err) {
    console.error("Google login error:", err);
    res.status(500).json({
      message: "Google login failed",
      error: process.env.NODE_ENV === "development" ? err.message : "An unexpected error occurred",
      ...(process.env.NODE_ENV === "development" && { stack: err.stack })
    });
  }
};


// ===============================
// FORGOT PASSWORD
// ===============================
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "Email not found" });

    // not sending email... just verifying so user can proceed
    return res.status(200).json({ message: "Email verified" });
  } catch (err) {
    console.error("Forgot error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// ===============================
// RESET PASSWORD
// ===============================
export const resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword)
      return res.status(400).json({ message: "Missing fields" });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    // Respecting your broken existing storage
    user.password_hash = newPassword;

    await user.save();

    return res.status(200).json({ message: "Password updated" });
  } catch (err) {
    console.error("Reset pass error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

