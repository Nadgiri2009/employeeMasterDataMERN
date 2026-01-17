const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// MIDDLEWARE
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// ROUTES  ✅ THIS LINE WAS MISSING OR WRONG
app.use("/api/auth", require("./routes/auth"));
app.use("/api/profile", require("./routes/profile"));
app.use("/api/admin", require("./routes/admin"));
app.use("/api/leave", require("./routes/leave"));

// TEST ROUTE (optional but helpful)
app.get("/", (req, res) => {
  res.send("Backend running");
});

// DB CONNECT
mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("MongoDB connected");
    
    // Create default admin if not exists
    const User = require("./models/User");
    const bcrypt = require("bcryptjs");
    const adminExists = await User.findOne({ email: "admin@example.com" });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash("admin", 10);
      await User.create({
        name: "Admin User",
        email: "admin@example.com",
        password: hashedPassword,
        role: "admin",
        profile: {},
        leaveBalance: {
          earnedLeave: 15,
          halfPayLeave: 20,
          casualLeave: 8,
          maternityLeave: 0,
          paternityLeave: 0,
          childCareLeave: 0,
          studyLeave: 0,
          specialDisabilityLeave: 0,
          hospitalLeave: 0,
          quarantineLeave: 0,
          extraordinaryLeave: 0,
        }
      });
      console.log("Default admin created");
    }
  })
  .catch((err) => console.error(err));

const PORT = process.env.PORT || 8000;
app.listen(PORT, () =>
  console.log(`Server running on port ${PORT}`)
);
