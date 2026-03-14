const Leave = require('../models/leave.js');
const LeaveBalance = require('../models/LeaveBalance.js');
const Holiday = require('../models/Holiday');
const Employee = require('../models/user.js');

// Helper function to calculate working days
const calculateWorkingDays = async (startDate, endDate, companyId) => {
  let start = new Date(startDate);
  let end = new Date(endDate);
  let count = 0;
  const workingDays = [];
  const excludedDays = [];
  
  // Get holidays in the date range
  const holidays = await Holiday.find({
    workDate: { 
      $gte: start.toISOString().split('T')[0], 
      $lte: end.toISOString().split('T')[0] 
    },
    isActive: true,
    $or: [
      { company: companyId },
      { company: null } // National holidays
    ]
  });
  
  const holidaySet = new Set(holidays.map(h => h.workDate));
  
  while (start <= end) {
    const dayOfWeek = start.getDay(); // 0 = Sunday, 6 = Saturday
    const dateStr = start.toISOString().split('T')[0];
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const isHoliday = holidaySet.has(dateStr);
    
    if (!isWeekend && !isHoliday) {
      count++;
      workingDays.push(dateStr);
    } else {
      excludedDays.push({
        date: dateStr,
        reason: isHoliday ? 'Holiday' : 'Weekend',
        holidayName: isHoliday ? 
          holidays.find(h => h.workDate === dateStr)?.name : null
      });
    }
    
    start.setDate(start.getDate() + 1);
  }
  
  return { 
    count, 
    workingDays, 
    excludedDays,
    holidays: Array.from(holidaySet)
  };
};

// Create leave application
const createLeave = async (req, res) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body;
    const employeeId = req.user._id;
    const companyId = req.user.company;
    const currentYear = new Date().getFullYear();

    // Parse dates
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    // Calculate working days using the helper function
    const { count: workingDays, excludedDays } = await calculateWorkingDays(
      start, 
      end, 
      companyId
    );
    
    // If no working days, return error
    if (workingDays === 0) {
      return res.status(400).json({
        success: false,
        message: 'Selected dates contain no working days (weekends or holidays only)',
        details: { excludedDays }
      });
    }

    // Validate dates
    if (start >= end) {
      return res.status(400).json({ 
        success: false,
        message: 'End date must be after start date' 
      });
    }

    // Check for overlapping leave requests
    const overlappingLeave = await Leave.findOne({
      employee: employeeId,
      status: { $in: ['pending', 'approved'] },
      $or: [
        {
          startDate: { $lte: end },
          endDate: { $gte: start }
        }
      ]
    });

    if (overlappingLeave) {
      const overlappingStart = new Date(overlappingLeave.startDate).toLocaleDateString();
      const overlappingEnd = new Date(overlappingLeave.endDate).toLocaleDateString();
      
      return res.status(400).json({
        success: false,
        message: `You already have a ${overlappingLeave.status} leave request from ${overlappingStart} to ${overlappingEnd} that overlaps with your requested dates.`,
        overlappingLeave: {
          id: overlappingLeave._id,
          leaveType: overlappingLeave.leaveType,
          startDate: overlappingLeave.startDate,
          endDate: overlappingLeave.endDate,
          status: overlappingLeave.status
        }
      });
    }

    // Find or create leave balance
    let balance = await LeaveBalance.findOne({ 
      employee: employeeId,
      year: currentYear
    });

    if (!balance) {
      balance = new LeaveBalance({
        employee: employeeId,
        company: companyId,
        year: currentYear,
      });
      await balance.save();
    }

    // Check if the leave type exists
    if (!balance[leaveType]) {
      return res.status(400).json({ 
        success: false,
        message: `Invalid leave type: ${leaveType}` 
      });
    }

    // Check leave balance using working days
    if (balance[leaveType].balance < workingDays) {
      return res.status(400).json({ 
        success: false,
        message: `Insufficient ${leaveType} leave balance. Available: ${balance[leaveType].balance} working days, Requested: ${workingDays} working days`,
        details: {
          available: balance[leaveType].balance,
          requested: workingDays,
          excludedDays
        }
      });
    }

    // Determine if user is a Learner or User based on role
    const employeeModel = req.user.role === 'learner' ? 'Learner' : 'User';

    const leave = new Leave({
      employee: employeeId,
      employeeModel: employeeModel,
      company: companyId,
      leaveType,
      startDate: start,
      endDate: end,
      duration: workingDays, // Store working days
      reason,
      status: 'pending',
      createdBy: req.user._id
    });
    
    await leave.save();

    const populatedLeave = await Leave.findById(leave._id)
      .populate('employee')
      .populate('approvedBy', 'firstName lastName');

    res.status(201).json({ 
      success: true,
      message: `Leave application submitted successfully for ${workingDays} working days`,
      leave: populatedLeave,
      details: {
        workingDays,
        excludedDays
      }
    });
    
  } catch (error) {
    console.error('Create leave error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
};

// Get current user's leaves
const getMyLeaves = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const employeeId = req.user._id;
    
    const query = { employee: employeeId };
    if (status) query.status = status;

    const leaves = await Leave.find(query)
      .populate('approvedBy', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Leave.countDocuments(query);

    // Get leave balance
    const balance = await LeaveBalance.findOne({ 
      employee: employeeId,
      year: new Date().getFullYear()
    });

    res.json({
      success: true,
      leaves,
      balance: balance || {
        annual: { entitlement: 15, taken: 0, balance: 15 },
        sick: { entitlement: 30, taken: 0, balance: 30 },
        family: { entitlement: 3, taken: 0, balance: 3 }
      },
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error('Get my leaves error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
};

// Get leave balance and calculate based on taken
const getLeaveBalance = async (req, res) => {
  try {
    const employeeId = req.user._id;
    const currentYear = new Date().getFullYear();

    // Find leave balance for the current year
    let balance = await LeaveBalance.findOne({
      employee: employeeId,
      year: currentYear
    });

    if (!balance) {
      // If no balance exists, create a default one
      balance = new LeaveBalance({
        employee: employeeId,
        company: req.user.company,
        year: currentYear
      });
      await balance.save();
    }

    // Calculate balances based on taken leaves
    const updatedBalance = {};
    for (const leaveType of ['annual', 'sick', 'family', 'maternity', 'paternity']) {
      const entitlement = balance[leaveType].entitlement;
      const taken = balance[leaveType].taken;
      const remainingBalance = entitlement - taken;

      updatedBalance[leaveType] = {
        entitlement,
        taken,
        balance: remainingBalance
      };
    }

    res.json({
      success: true,
      balance: updatedBalance
    });
  } catch (error) {
    console.error('Get leave balance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Get pending leaves for admin
const getPendingLeaves = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
    const query = { 
      // company: req.user.company,
      status: 'pending'
    };

    const leaves = await Leave.find(query)
      .populate('employee', 'firstName lastName employeeId department')
      .populate('createdBy', 'firstName lastName')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Leave.countDocuments(query);

    res.json({
      success: true,
      leaves,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error('Get pending leaves error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
};

// Approve leave
const approveLeave = async (req, res) => {
  try {
    const { id } = req.params;
    
    const leave = await Leave.findById(id);
    if (!leave) {
      return res.status(404).json({ 
        success: false,
        message: 'Leave request not found' 
      });
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({ 
        success: false,
        message: 'Leave request already processed' 
      });
    }

    // Update leave balance
    const balance = await LeaveBalance.findOne({
      employee: leave.employee,
      year: new Date().getFullYear()
    });

    if (!balance) {
      // Create balance record if it doesn't exist
      const newBalance = new LeaveBalance({
        employee: leave.employee,
        company: leave.company,
        year: new Date().getFullYear()
      });
      await newBalance.save();
    } else {
      balance[leave.leaveType].taken += leave.duration;
      balance[leave.leaveType].balance -= leave.duration;
      await balance.save();
    }

    leave.status = 'approved';
    leave.approvedBy = req.user._id;
    leave.approvedAt = new Date();
    await leave.save();

    const populatedLeave = await Leave.findById(leave._id)
      .populate('employee', 'firstName lastName employeeId')
      .populate('approvedBy', 'firstName lastName');

    res.json({ 
      success: true,
      message: 'Leave request approved successfully', 
      leave: populatedLeave 
    });
  } catch (error) {
    console.error('Approve leave error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
};

// Reject leave
const rejectLeave = async (req, res) => {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;
    
    const leave = await Leave.findById(id);
    if (!leave) {
      return res.status(404).json({ 
        success: false,
        message: 'Leave request not found' 
      });
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({ 
        success: false,
        message: 'Leave request already processed' 
      });
    }

    leave.status = 'rejected';
    leave.approvedBy = req.user._id;
    leave.approvedAt = new Date();
    leave.rejectionReason = rejectionReason;
    await leave.save();

    const populatedLeave = await Leave.findById(leave._id)
      .populate('employee', 'firstName lastName employeeId')
      .populate('approvedBy', 'firstName lastName');

    res.json({ 
      success: true,
      message: 'Leave request rejected successfully', 
      leave: populatedLeave 
    });
  } catch (error) {
    console.error('Reject leave error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
};

// Get leave by ID
const getLeaveById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const leave = await Leave.findById(id)
      .populate('employee', 'firstName lastName employeeId department')
      .populate('approvedBy', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName');

    if (!leave) {
      return res.status(404).json({ 
        success: false,
        message: 'Leave request not found' 
      });
    }

    // Check permission (either the employee or admin from same company)
    const isOwner = leave.employee._id.toString() === req.user._id.toString();
    const isSameCompany = leave.company.toString() === req.user.company.toString();
    
    if (!isOwner && !isSameCompany) {
      return res.status(403).json({ 
        success: false,
        message: 'Access denied' 
      });
    }

    res.json({
      success: true,
      leave
    });
  } catch (error) {
    console.error('Get leave by ID error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
};

// Cancel leave
const cancelLeave = async (req, res) => {
  try {
    const { id } = req.params;
    
    const leave = await Leave.findById(id);
    if (!leave) {
      return res.status(404).json({ 
        success: false,
        message: 'Leave request not found' 
      });
    }

    // Check if user is the owner
    if (leave.employee.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        success: false,
        message: 'You can only cancel your own leave requests' 
      });
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({ 
        success: false,
        message: 'Only pending leave requests can be cancelled' 
      });
    }

    await Leave.findByIdAndDelete(id);

    res.json({ 
      success: true,
      message: 'Leave request cancelled successfully' 
    });
  } catch (error) {
    console.error('Cancel leave error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
};

// Get all leave requests (for admin)
const getLeaveRequests = async (req, res) => {
  try {
    const { status, page = 1, limit = 10, employeeId } = req.query;
    
    const query = { 
      // company: req.user.company
     };
    if (status) query.status = status;
    if (employeeId) query.employee = employeeId;

    const leaves = await Leave.find(query)
      .populate('employee', 'firstName lastName employeeId department')
      .populate('approvedBy', 'firstName lastName')
      .populate('createdBy', 'firstName lastName')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Leave.countDocuments(query);

    res.json({
      success: true,
      leaves,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error('Get leave requests error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
};

module.exports = {
  createLeave,
  getMyLeaves,
  getPendingLeaves,
  approveLeave,
  rejectLeave,
  getLeaveById,
  cancelLeave,
  getLeaveRequests,
  getLeaveBalance
};
