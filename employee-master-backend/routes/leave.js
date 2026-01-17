const express = require('express');
const Leave = require('../models/Leave');
const User = require('../models/User');
const auth = require('../middleware/authMiddleware');

const router = express.Router();

// Employee: Apply for leave
router.post('/apply', auth(['employee']), async (req, res) => {
  try {
    const { leaveType, startDate, endDate, days, reason } = req.body;
    const employee = req.user.id;

    const leave = await Leave.create({
      employee,
      leaveType,
      startDate,
      endDate,
      days,
      reason
    });

    res.status(201).json(leave);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Employee: Get their leaves
router.get('/my-leaves', auth(['employee']), async (req, res) => {
  try {
    const leaves = await Leave.find({ employee: req.user.id }).sort({ createdAt: -1 });
    res.json(leaves);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Get all leaves
router.get('/all', auth(['admin']), async (req, res) => {
  try {
    const leaves = await Leave.find().populate('employee', 'name email').sort({ createdAt: -1 });
    res.json(leaves);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Approve/Reject leave
router.put('/:id/status', auth(['admin']), async (req, res) => {
  try {
    const { status, comments } = req.body;
    const leave = await Leave.findByIdAndUpdate(
      req.params.id,
      { status, approvedBy: req.user.id, comments },
      { new: true }
    ).populate('employee', 'name email');
    if (!leave) {
      return res.status(404).json({ message: 'Leave not found' });
    }
    res.json(leave);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;