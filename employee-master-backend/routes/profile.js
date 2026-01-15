const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");

const EmployeeProfile = require("../models/EmployeeProfile");

// GET logged-in employee profile
router.get("/", async (req, res) => {

  try {
    const profile = await EmployeeProfile.findOne({ user: req.user.id });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    res.json(profile);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
