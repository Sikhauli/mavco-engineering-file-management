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
  }
};

module.exports = {
    createLeave,
    approveLeave,
    rejectLeave,
    cancelLeave,
    getMyLeaves,
    getLeaveById,
    getPendingLeaves
  };