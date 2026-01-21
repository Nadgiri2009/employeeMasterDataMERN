const mongoose = require('mongoose');

const leaveSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  leaveType: {
    type: String,
    required: true,
    enum: [
      // Camel case keys (for database storage)
      'earnedLeave',
      'halfPayLeave',
      'commutedLeave',
      'leaveNotDue',
      'casualLeave',
      'maternityLeave',
      'paternityLeave',
      'childCareLeave',
      'studyLeave',
      'extraordinaryLeave',
      'specialDisabilityLeave',
      'hospitalLeave',
      'quarantineLeave',
      // Display names (for backward compatibility)
      'Earned Leave',
      'Half Pay Leave',
      'Commuted Leave',
      'Leave Not Due',
      'Maternity Leave',
      'Paternity Leave',
      'Child Care Leave',
      'Study Leave',
      'Casual Leave',
      'Extraordinary Leave',
      'Special Disability Leave',
      'Hospital Leave',
      'Quarantine Leave'
    ]
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  days: {
    type: Number,
    required: true
  },
  reason: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: {
    type: Date
  },
  rejectedAt: {
    type: Date
  },
  comments: String
}, { timestamps: true });

module.exports = mongoose.model('Leave', leaveSchema);