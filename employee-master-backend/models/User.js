const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, 
    required: true, 
    unique: true,
  lowercase:true,
trim:true, },
  password: { type: String, required: true },
  role:{type: String,default: 'employee'
  },
  profile:{
    personal: {
      employeeCode: String,
      lastName: String,
      firstName: String,
      middleName: String,
      lastNameMarathi: String,
      firstNameMarathi: String,
      middleNameMarathi: String,
      phoneNumber: String,
      mobileNumber: String,
      mailId: String,
      gender: String,
      bloodGroup: String,
      dob: Date,
      age: Number,
      aadharNo: String,
      panNo: String,
      religion: String,
      caste: String,
      category: String,
      maritalStatus: String,
      nationality: String,
      physicallyHandicapped: { type: Boolean, default: false },
      handicapPercentage: Number,
      dateOfJoining: Date,
      orderNo: String,
      orderDate: Date,
      dept: String,
      designation: String,
      salary: Number,
      employeeType: String,
      currentBasic: Number,
      paymentDepartment: String,
      reporting: String,
      employeeActiveStatus: { type: Boolean, default: true },
      basicStartDate: Date,
      basicReminderDate: Date,
      workStartTiming: String,
      workEndTiming: String,
      paymentBudget: String,
      pfAccountNo: String,
      isHouseUnder2km: { type: Boolean, default: false },
      classType: String,
      bankName: String,
      bankAccountNo: String,
      currentAddress: {
        line1: String,
        line2: String,
        city: String,
        taluka: String,
        district: String,
        state: String,
        pinCode: String,
        line1Marathi: String,
        line2Marathi: String,
        cityMarathi: String,
        talukaMarathi: String,
        districtMarathi: String,
        stateMarathi: String,
        pinCodeMarathi: String,
      },
      permanentAddress: {
        line1: String,
        line2: String,
        city: String,
        taluka: String,
        district: String,
        state: String,
        pinCode: String,
        line1Marathi: String,
        line2Marathi: String,
        cityMarathi: String,
        talukaMarathi: String,
        districtMarathi: String,
        stateMarathi: String,
        pinCodeMarathi: String,
      },
      photo: String, // base64 or url
      rightThumbPrint: String,
      leftThumbPrint: String,
      familyPhoto: String,
      idCardPhoto: String,
      pensionScheme: String,
      pensionNumber: String,
      bonus: Number,
      retirementDate: Date,
    },
    education: [{
      srNo: Number,
      education: String,
      boardUniversity: String,
      year: Number,
      marks: String,
      percentage: Number,
      remarks: String,
      state: String,
    }],
    family: [{
      srNo: Number,
      relationType: String,
      name: String,
      phoneNumber: String,
      bloodGroup: String,
      dob: Date,
      age: Number,
      pension: { type: Boolean, default: false },
      pensionPercentage: Number,
    }],
    documents: [{
      name: String,
      file: String, // base64 or url
      size: Number,
    }],
  },
  leaveBalance: {
    // Service-Based Leaves
    earnedLeave: { type: Number, default: 15 },
    halfPayLeave: { type: Number, default: 20 },
    commutedLeave: { type: Number, default: 0 },
    leaveNotDue: { type: Number, default: 0 },
    
    // Personal & Family Leaves
    casualLeave: { type: Number, default: 8 },
    maternityLeave: { type: Number, default: 0 }, // for females
    paternityLeave: { type: Number, default: 0 }, // for males
    childCareLeave: { type: Number, default: 0 }, // for females
    studyLeave: { type: Number, default: 0 },
    extraordinaryLeave: { type: Number, default: 0 },
    
    // Special & Injury-Related Leaves
    specialDisabilityLeave: { type: Number, default: 0 },
    hospitalLeave: { type: Number, default: 0 },
    quarantineLeave: { type: Number, default: 0 },
  }
}, { timestamps: true }   
);

// Hash password before saving
// userSchema.pre('save', async function (next) {
//   if (!this.isModified('password')) return next();
//   this.password = await bcrypt.hash(this.password, 10);
//   next();
// });

// Compare password
userSchema.methods.comparePassword = async function (password) {
  return bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('User', userSchema);