const express = require('express');
const Leave = require('../models/Leave');
const User = require('../models/User');
const auth = require('../middleware/authMiddleware');

const router = express.Router();

// ==================== HELPER FUNCTIONS ====================

/**
 * Check for overlapping leave dates for an employee
 */
const checkOverlappingLeaves = async (employeeId, startDate, endDate, excludeLeaveId = null) => {
  const query = {
    employee: employeeId,
    status: { $in: ['pending', 'approved'] },
    $or: [
      { startDate: { $lte: endDate }, endDate: { $gte: startDate } }
    ]
  };

  if (excludeLeaveId) {
    query._id = { $ne: excludeLeaveId };
  }

  const overlapping = await Leave.findOne(query);
  return overlapping;
};

/**
 * Calculate total leave days used for a specific leave type
 */
const calculateUsedLeaves = async (employeeId, leaveType) => {
  const approvedLeaves = await Leave.find({
    employee: employeeId,
    leaveType,
    status: 'approved'
  });

  return approvedLeaves.reduce((total, leave) => total + leave.days, 0);
};

// ==================== EMPLOYEE ROUTES ====================

/**
 * Employee: Apply for leave
 * Validates balance, checks overlapping dates, creates pending leave request
 */
router.post('/apply', auth(['employee']), async (req, res) => {
  try {
    const { leaveType, startDate, endDate, days, reason } = req.body;
    const employeeId = req.user.id;

    console.log('📝 Leave Application Request:', { leaveType, startDate, endDate, days, employeeId });

    // Validation: Check required fields
    if (!leaveType || !startDate || !endDate || !days || !reason) {
      return res.status(400).json({ 
        message: 'All fields are required (leaveType, startDate, endDate, days, reason)' 
      });
    }

    // Validation: Check date validity
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end < start) {
      return res.status(400).json({ message: 'End date cannot be before start date' });
    }

    // Validation: Check if days calculation is correct
    const calculatedDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
    if (calculatedDays !== parseInt(days)) {
      return res.status(400).json({ 
        message: `Days mismatch. Expected ${calculatedDays} days, got ${days}` 
      });
    }

    // Get employee's leave balance
    const employee = await User.findById(employeeId);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const availableBalance = employee.leaveBalance[leaveType];
    if (availableBalance === undefined) {
      return res.status(400).json({ message: `Invalid leave type: ${leaveType}` });
    }

    // Calculate already used leaves
    const usedLeaves = await calculateUsedLeaves(employeeId, leaveType);
    const remainingBalance = availableBalance - usedLeaves;

    // Validation: Check sufficient balance
    if (remainingBalance < days) {
      return res.status(400).json({ 
        message: `Insufficient leave balance. Available: ${remainingBalance} days, Requested: ${days} days`,
        availableBalance: remainingBalance,
        requested: days
      });
    }

    // Validation: Check overlapping leaves
    const overlapping = await checkOverlappingLeaves(employeeId, startDate, endDate);
    if (overlapping) {
      return res.status(400).json({ 
        message: 'Leave dates overlap with existing leave request',
        overlappingLeave: {
          id: overlapping._id,
          startDate: overlapping.startDate,
          endDate: overlapping.endDate,
          status: overlapping.status
        }
      });
    }

    // Create leave application with PENDING status
    const leave = await Leave.create({
      employee: employeeId,
      leaveType,
      startDate,
      endDate,
      days: parseInt(days),
      reason,
      status: 'pending'
    });

    console.log('✅ Leave application created with PENDING status:', leave._id);
    res.status(201).json({ 
      message: 'Leave application submitted successfully',
      leave,
      remainingBalance: remainingBalance - days
    });

  } catch (err) {
    console.error('❌ Leave application error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

/**
 * Employee: Get their leave history with balance details
 */
router.get('/my-leaves', auth(['employee']), async (req, res) => {
  try {
    const employeeId = req.user.id;
    
    // Get all leaves
    const leaves = await Leave.find({ employee: employeeId })
      .sort({ createdAt: -1 });

    // Get employee's leave balance
    const employee = await User.findById(employeeId);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Calculate used leaves for each type
    const leaveTypes = Object.keys(employee.leaveBalance);
    const balanceDetails = {};

    for (const type of leaveTypes) {
      const used = await calculateUsedLeaves(employeeId, type);
      const allotted = employee.leaveBalance[type];
      
      balanceDetails[type] = {
        allotted,
        used,
        remaining: allotted - used
      };
    }

    res.json({ 
      leaves,
      balanceDetails
    });

  } catch (err) {
    console.error('❌ Get leaves error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

/**
 * Employee: Get leave balance summary
 */
router.get('/balance', auth(['employee']), async (req, res) => {
  try {
    const employeeId = req.user.id;
    
    const employee = await User.findById(employeeId);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const leaveTypes = Object.keys(employee.leaveBalance);
    const balanceSummary = {};

    for (const type of leaveTypes) {
      const used = await calculateUsedLeaves(employeeId, type);
      const allotted = employee.leaveBalance[type];
      
      balanceSummary[type] = {
        allotted,
        used,
        remaining: allotted - used,
        pending: await Leave.countDocuments({ 
          employee: employeeId, 
          leaveType: type, 
          status: 'pending' 
        })
      };
    }

    res.json(balanceSummary);

  } catch (err) {
    console.error('❌ Get balance error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// ==================== ADMIN ROUTES ====================

/**
 * Admin: Get all leave requests with employee details
 */
router.get('/all', auth(['admin']), async (req, res) => {
  try {
    const { status, leaveType } = req.query;
    
    const filter = {};
    if (status) filter.status = status;
    if (leaveType) filter.leaveType = leaveType;

    const leaves = await Leave.find(filter)
      .populate('employee', 'name email profile.personal.employeeCode')
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(leaves);

  } catch (err) {
    console.error('❌ Get all leaves error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

/**
 * Admin: Approve or Reject leave with automatic balance deduction
 */
router.put('/:id/status', auth(['admin']), async (req, res) => {
  try {
    const { status, comments } = req.body;
    const leaveId = req.params.id;
    const adminId = req.user.id;

    console.log('🔍 Admin action on leave:', { leaveId, status, adminId });

    // Validation: Check status value
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ 
        message: 'Invalid status. Must be "approved" or "rejected"' 
      });
    }

    // Get the leave request
    const leave = await Leave.findById(leaveId).populate('employee');
    if (!leave) {
      return res.status(404).json({ message: 'Leave request not found' });
    }

    // Edge Case: Prevent double approval/rejection
    if (leave.status !== 'pending') {
      return res.status(400).json({ 
        message: `Leave already ${leave.status}. Cannot modify.`,
        currentStatus: leave.status
      });
    }

    // Get employee details
    const employee = await User.findById(leave.employee);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // If APPROVING the leave
    if (status === 'approved') {
      // Check current balance (recalculate to ensure accuracy)
      const usedLeaves = await calculateUsedLeaves(leave.employee, leave.leaveType);
      const availableBalance = employee.leaveBalance[leave.leaveType];
      const remainingBalance = availableBalance - usedLeaves;

      // Edge Case: Check if balance is still sufficient
      if (remainingBalance < leave.days) {
        return res.status(400).json({ 
          message: `Cannot approve. Insufficient balance. Available: ${remainingBalance} days, Required: ${leave.days} days`,
          availableBalance: remainingBalance,
          required: leave.days
        });
      }

      // Edge Case: Check overlapping approved leaves
      const overlapping = await checkOverlappingLeaves(
        leave.employee, 
        leave.startDate, 
        leave.endDate, 
        leaveId
      );

      if (overlapping && overlapping.status === 'approved') {
        return res.status(400).json({ 
          message: 'Cannot approve. Dates overlap with already approved leave',
          overlappingLeave: {
            id: overlapping._id,
            startDate: overlapping.startDate,
            endDate: overlapping.endDate
          }
        });
      }

      // Update leave status to APPROVED
      leave.status = 'approved';
      leave.approvedBy = adminId;
      leave.comments = comments;
      leave.approvedAt = new Date();
      await leave.save();

      // Note: Balance deduction is virtual (calculated from approved leaves)
      // No need to update User.leaveBalance directly

      console.log('✅ Leave APPROVED:', {
        leaveId: leave._id,
        employee: employee.name,
        type: leave.leaveType,
        days: leave.days,
        newRemaining: remainingBalance - leave.days
      });

      const updatedLeave = await Leave.findById(leaveId)
        .populate('employee', 'name email profile.personal.employeeCode')
        .populate('approvedBy', 'name email');

      return res.json({ 
        message: 'Leave approved successfully',
        leave: updatedLeave,
        balanceInfo: {
          type: leave.leaveType,
          allotted: availableBalance,
          usedBefore: usedLeaves,
          usedNow: usedLeaves + leave.days,
          remaining: remainingBalance - leave.days
        }
      });
    }

    // If REJECTING the leave
    if (status === 'rejected') {
      leave.status = 'rejected';
      leave.approvedBy = adminId;
      leave.comments = comments;
      leave.rejectedAt = new Date();
      await leave.save();

      console.log('❌ Leave REJECTED:', {
        leaveId: leave._id,
        employee: employee.name,
        type: leave.leaveType,
        days: leave.days,
        reason: comments
      });

      const updatedLeave = await Leave.findById(leaveId)
        .populate('employee', 'name email profile.personal.employeeCode')
        .populate('approvedBy', 'name email');

      return res.json({ 
        message: 'Leave rejected. No balance deducted.',
        leave: updatedLeave
      });
    }

  } catch (err) {
    console.error('❌ Status update error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

/**
 * Admin: Get leave statistics
 */
router.get('/statistics', auth(['admin']), async (req, res) => {
  try {
    const stats = {
      total: await Leave.countDocuments(),
      pending: await Leave.countDocuments({ status: 'pending' }),
      approved: await Leave.countDocuments({ status: 'approved' }),
      rejected: await Leave.countDocuments({ status: 'rejected' }),
      byType: {}
    };

    // Get counts by leave type
    const leaveTypes = [
      'earnedLeave', 'halfPayLeave', 'commutedLeave', 'leaveNotDue',
      'casualLeave', 'maternityLeave', 'paternityLeave', 'childCareLeave',
      'studyLeave', 'extraordinaryLeave', 'specialDisabilityLeave',
      'hospitalLeave', 'quarantineLeave'
    ];

    for (const type of leaveTypes) {
      stats.byType[type] = await Leave.countDocuments({ leaveType: type });
    }

    res.json(stats);

  } catch (err) {
    console.error('❌ Get statistics error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

module.exports = router;