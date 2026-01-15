const mongoose = require("mongoose");

const EmployeeProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

  employeeCode: String,
  firstName: String,
  lastName: String,
  mobile: String,
  gender: String,
  dob: Date,

  education: [],
  family: [],
  leave: [],
  documents: [],
});

module.exports = mongoose.model("EmployeeProfile", EmployeeProfileSchema);
