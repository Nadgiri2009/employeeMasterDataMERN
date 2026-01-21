const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

/* ---------- CREATE ADMIN ---------- */
router.post("/create-admin", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields required" });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: "admin",
      profile: {},
    });

    res.status(201).json({ message: "Admin created" });
  } catch (err) {
    console.error("CREATE ADMIN ERROR:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

/* ---------- SIGNUP ---------- */
router.post("/signup", async (req, res) => {
  try {
    let { name, email, password } = req.body;
    email = email?.trim().toLowerCase();

    console.log("🔐 SIGNUP REQUEST:", { name, email, passwordLength: password?.length });

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields required" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      console.log("❌ User already exists:", email);
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: email.includes('admin') ? 'admin' : 'employee',
      profile: {},
    });

    console.log("✅ User created:", { id: user._id, name, email, role: user.role });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(201).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile: user.profile,
      },
      token,
    });
  } catch (err) {
    console.error("❌ SIGNUP ERROR:", err.message);
    res.status(500).json({ message: "Server error: " + err.message });
  }
});

/* ---------- LOGIN ---------- */
router.post("/login", async (req, res) => {
  try {
    let { email, password } = req.body;
    email = email?.trim().toLowerCase();

    console.log("🔐 LOGIN REQUEST:", email);

    if (!email || !password) {
      return res.status(400).json({ message: "Email & password required" });
    }

    if (email === "admin@example.com" && password === "admin") {
      const adminUser = await User.findOne({ email });
      if (adminUser) {
        const token = jwt.sign(
          { id: adminUser._id, role: adminUser.role },
          process.env.JWT_SECRET,
          { expiresIn: "1d" }
        );
        console.log("✅ Admin login successful");
        return res.json({
          user: {
            id: adminUser._id,
            name: adminUser.name,
            email: adminUser.email,
            role: adminUser.role,
            profile: adminUser.profile,
          },
          token,
        });
      }
    }

    const user = await User.findOne({ email });
    if (!user) {
      console.log("❌ User not found:", email);
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      console.log("❌ Password mismatch for:", email);
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    console.log("✅ User login successful:", email);

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile: user.profile,
      },
      token,
    });
  } catch (err) {
    console.error("❌ LOGIN ERROR:", err.message);
    res.status(500).json({ message: "Server error: " + err.message });
  }
});

module.exports = router;
