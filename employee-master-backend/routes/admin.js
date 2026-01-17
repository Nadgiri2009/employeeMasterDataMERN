const express = require("express");
const User = require("../models/User");
const auth = require("../middleware/authMiddleware");
const bcrypt = require("bcryptjs");

const router = express.Router();

// GET all employees
router.get("/employees", auth(["admin"]), async (req, res) => {
  try {
    const users = await User.find({ role: "employee" }).select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// CREATE new employee
router.post("/employees", auth(["admin"]), async (req, res) => {
  try {
    const { name, email, password, profile } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password required" });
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
      role: "employee",
      profile: profile || {},
    });

    res.status(201).json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      profile: user.profile,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// UPDATE employee
router.put("/employees/:id", auth(["admin"]), async (req, res) => {
  try {
    const { name, email, profile } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email: email?.toLowerCase(), profile },
      { new: true }
    ).select("-password");
    if (!user) {
      return res.status(404).json({ message: "Employee not found" });
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE employee
router.delete("/employees/:id", auth(["admin"]), async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "Employee not found" });
    }
    res.json({ message: "Employee deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
