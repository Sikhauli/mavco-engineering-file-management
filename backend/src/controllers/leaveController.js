<<<<<<< HEAD
const LeaveService = require('../services/LeaveService.js');
const { 
  calculateRemainingLeaveDays,
  checkLeaveOverlap 
} = require('../utils/leaveCalculations.js')
const ApiResponse = require('../utils/ApiResponse.js');
const { routeErrors } = require("../helpers/helper");

const httpStatus = require('http-status');

const createLeave = async (req, res) => {
  try {
    // Check for overlapping leaves
    const hasOverlap = await checkLeaveOverlap(
      req.user._id,
      req.body.startDate,
      req.body.endDate
    );
    
    if (hasOverlap) {
      return routeErrors(res, httpStatus.BAD_REQUEST, "Leave dates overlap with existing request!");
    }

    // Check available leave balance
    const remainingDays = await calculateRemainingLeaveDays(
      req.user._id,
      req.body.leaveType
    );
    
    const requestedDays = Math.ceil(
      (new Date(req.body.endDate) - new Date(req.body.startDate)) / (1000 * 60 * 60 * 24)
    ) + 1;

    if (requestedDays > remainingDays) {
      return routeErrors(res, httpStatus.BAD_REQUEST, `Insufficient ${req.body.leaveType} leave balance. Remaining: ${remainingDays} days!`);
    }

    await LeaveService.createLeave({
      ...req.body,
      employee: req.user._id,
      days: requestedDays,
      end: req.body.endDate,
      start: req.body.startDate, 
    });

    res.status(200).json({ message: "Leave request created successfully" });

  } catch (error) {
    routeErrors(res, error, "Leave request failed to create!");
  }
};

const approveLeave = async (req, res) => {
  try {
    const leave = await LeaveService.updateLeaveStatus(
      req.params.id,
      'approved',
      req.user._id,
      req.body.comment
    );

    res.status(httpStatus.OK).json(
      new ApiResponse(httpStatus.OK, leave, 'Leave approved successfully')
    );
  } catch (error) {
    routeErrors(res, error, "Leave failed to approved");
  }
};

const rejectLeave = async (req, res) => {
  try {
    const { reason } = req.body;
    if (!reason) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'Rejection reason is required');
    }

    await LeaveService.updateLeaveStatus(
      req.params.id,
      'rejected',
      req.user._id,
      reason
    );

    res.status(200).json({ message: "Leave rejected successfully" });

  } catch (error) {
    routeErrors(res, error, "Leave failed to reject");
  }
};

const cancelLeave = async (req, res) => {
  try {
    const leave = await LeaveService.cancelLeave(
      req.params.id,
      req.user._id
    );

    res.status(200).json({ message: "Leave cancelled successfully" });

  } catch (error) {
    routeErrors(res, error, "Leave failed to cancel");
  }
};

const getMyLeaves = async (req, res) => {
  try {
    const leaves = await LeaveService.getLeavesByEmployee(req.user._id);

    res.status(200).json(leaves);

  } catch (error) {
    routeErrors(res, error, "Leave failed to retrieve");
  }
};

const getLeaveById = async (req, res) => {
  try {
    const leave = await LeaveService.getLeaveById(req.params.id);
    res.status(200).json(leave);

  } catch (error) {
    routeErrors(res, error, "Leave failed to retrieve");
  }
};

const getPendingLeaves = async (req, res) => {
  try {
    const leaves = await LeaveService.getPendingLeaves();
    res.status(200).json(leaves);
    
  } catch (error) {
    routeErrors(res, error, "Failed to retrieve pending leaves");
=======
const Leave = require('../models/leave.js');
const LeaveBalance = require('../models/LeaveBalance.js');
const Employee = require('../models/user.js');

// Create leave application
const createLeave = async (req, res) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body;
    const employeeId = req.user._id; // From authentication

    // Calculate duration
    const start = new Date(startDate);
    const end = new Date(endDate);
    const duration = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

    // Validate dates
    if (start >= end) {
      return res.status(400).json({ 
        message: 'End date must be after start date' 
      });
    }

    // Check leave balance
    const balance = await LeaveBalance.findOne({ 
      employee: employeeId,
      year: new Date().getFullYear()
    });

    if (!balance) {
      return res.status(400).json({ 
        message: 'Leave balance not found for employee' 
      });
    }

    if (balance[leaveType].balance < duration) {
      return res.status(400).json({ 
        message: `Insufficient ${leaveType} leave balance. Available: ${balance[leaveType].balance} days` 
      });
    }

    const leave = new Leave({
      employee: employeeId,
      company: req.user.company,
      leaveType,
      startDate: start,
      endDate: end,
      duration,
      reason,
      status: 'pending',
      createdBy: req.user._id
    });

    await leave.save();

    const populatedLeave = await Leave.findById(leave._id)
      .populate('employee', 'firstName lastName employeeId')
      .populate('approvedBy', 'firstName lastName');

    res.status(201).json({ 
      success: true,
      message: 'Leave application submitted successfully', 
      leave: populatedLeave 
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

// Get pending leaves for admin
const getPendingLeaves = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
    const query = { 
      company: req.user.company,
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

    // Check if user has permission to approve (same company)
    if (leave.company.toString() !== req.user.company.toString()) {
      return res.status(403).json({ 
        success: false,
        message: 'Access denied' 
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
        annual: { entitlement: 15, taken: 0, balance: 15 },
        sick: { entitlement: 30, taken: 0, balance: 30 },
        family: { entitlement: 3, taken: 0, balance: 3 },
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

    // Check if user has permission to reject (same company)
    if (leave.company.toString() !== req.user.company.toString()) {
      return res.status(403).json({ 
        success: false,
        message: 'Access denied' 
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
    
    const query = { company: req.user.company };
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
>>>>>>> main
  }
};

module.exports = {
<<<<<<< HEAD
    createLeave,
    approveLeave,
    rejectLeave,
    cancelLeave,
    getMyLeaves,
    getLeaveById,
    getPendingLeaves
  };
=======
  createLeave,
  getMyLeaves,
  getPendingLeaves,
  approveLeave,
  rejectLeave,
  getLeaveById,
  cancelLeave,
  getLeaveRequests
};
>>>>>>> main
