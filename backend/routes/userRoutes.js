const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");

// register
router.post("/register", async (req, res) => {
  try {
    const { name, username, email, password, repassword } = req.body;

    if (!name || !username || !email || !password) {
      return res.status(400).json({ msg: "Please enter all fields" });
    }
    if (password !== repassword) {
      return res.status(400).json({ msg: "Passwords do not match" });
    }

    const existingUserByUsername = await User.findOne({ username });
    if (existingUserByUsername) {
      return res.status(400).json({ msg: "Username already taken" });
    }
    const existingUserByEmail = await User.findOne({ email });
    if (existingUserByEmail) {
      return res.status(400).json({ msg: "Email already in use" });
    }

    const user = await User.create({ name, username, email, password });

    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(201).json({ msg: "User registered successfully", user: userResponse });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
});

// login
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ msg: "Please provide username and password" });
    }

    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ msg: "Invalid credentials" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ msg: "Invalid credentials" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ token, isFirstLogin: user.isFirstLogin });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
});

// Forgot Password - Step 1: Verify username and email, then send link
router.post("/forgot-password", async (req, res) => {
    try {
        const { username, email } = req.body;
        const user = await User.findOne({ username });

        if (!user || user.email !== email) {
            return res.status(400).json({ msg: "Username and email do not match." });
        }

        const resetToken = jwt.sign({ id: user._id }, process.env.JWT_RESET_SECRET, { expiresIn: '15m' });
        
        const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

        const transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port: process.env.EMAIL_PORT,
            secure: process.env.EMAIL_PORT == 465,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });

        await transporter.sendMail({
            from: `"Logistox Support" <${process.env.EMAIL_USER}>`,
            to: user.email,
            subject: "Password Reset Request",
            html: `<p>You requested a password reset.</p>
                   <p>Click this <a href="${resetUrl}">link</a> to reset your password.</p>
                   <p>This link will expire in 15 minutes.</p>`,
        });

        res.json({ msg: "Password reset link has been sent to your email." });

    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: "Server error" });
    }
});

// Reset Password
router.post("/reset-password/:token", async (req, res) => {
    try {
        const { token } = req.params;
        const { password, repassword } = req.body;

        if (password !== repassword) {
            return res.status(400).json({ msg: "Passwords do not match" });
        }

        const decoded = jwt.verify(token, process.env.JWT_RESET_SECRET);
        
        const user = await User.findById(decoded.id);
        if (!user) {
            return res.status(400).json({ msg: "Invalid token or user does not exist." });
        }

        user.password = password;
        await user.save();

        res.json({ msg: "Password has been reset successfully." });

    } catch (error) {
        console.error(error);
        if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
            return res.status(400).json({ msg: "Invalid or expired token." });
        }
        res.status(500).json({ msg: "Server error" });
    }
});
// Change Password
router.post("/change-password", async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ msg: "No token, authorization denied" });

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);

        if (!user) return res.status(404).json({ msg: "User not found" });

        const { oldPassword, newPassword } = req.body;
        
        if (oldPassword) {
            const isMatch = await bcrypt.compare(oldPassword, user.password);
            if (!isMatch) return res.status(400).json({ msg: "Incorrect old password" });
        }

        user.password = newPassword;
        user.isFirstLogin = false;
        await user.save();

        res.json({ msg: "Password changed successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ msg: "Server error" });
    }
});

module.exports = router;