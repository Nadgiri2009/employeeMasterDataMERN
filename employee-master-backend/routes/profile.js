const express = require("express");
const User = require("../models/User");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

/* GET PROFILE */
router.get("/", auth(), async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");
  res.json(user);
});

/* UPDATE PROFILE */
router.put("/", auth(), async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (!user.profile) user.profile = {};
    if (!user.profile.personal) user.profile.personal = {};
    if (!user.profile.education) user.profile.education = [];
    if (!user.profile.family) user.profile.family = [];
    if (!user.profile.documents) user.profile.documents = [];

    if (req.body.personal) user.profile.personal = req.body.personal;
    if (req.body.education) user.profile.education = req.body.education;
    if (req.body.family) user.profile.family = req.body.family;
    if (req.body.documents) user.profile.documents = req.body.documents;

    await user.save();
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
