const express = require('express');
const router = express.Router();
const {
  clockIn,
  clockOut,
  startBreak,
  endBreak,
  getMyAttendance,
  getMyTimesheet,
  getMyOvertime,
  requestOvertime,
  manualEntry,
  getCurrentShiftStatus,
  getAllAttendance,
  approveManualEntry,
  rejectManualEntry,
  getOvertimeRequests,
  approveOvertime,
  rejectOvertime
} = require('../controllers/attendanceController');
const {
  adminAuthentication,
  userAuthentication
} = require('../Middleware/authVerification');

// Employee routes
router.post('/clock-in', userAuthentication, clockIn);
router.post('/clock-out', userAuthentication, clockOut);
router.post('/break/start', userAuthentication, startBreak);
router.post('/break/end', userAuthentication, endBreak);
router.get('/my-attendance', userAuthentication, getMyAttendance);
router.get('/my-timesheet', userAuthentication, getMyTimesheet);
router.get('/my-overtime', userAuthentication, getMyOvertime);
router.post('/overtime/request', userAuthentication, requestOvertime);
router.post('/manual-entry', userAuthentication, manualEntry);
router.get('/current-status', userAuthentication, getCurrentShiftStatus);

// Admin routes
router.get('/admin/all', adminAuthentication, getAllAttendance);
router.patch('/admin/manual/:id/approve', adminAuthentication, approveManualEntry);
router.delete('/admin/manual/:id/reject', adminAuthentication, rejectManualEntry);
router.get('/admin/overtime', adminAuthentication, getOvertimeRequests);
router.patch('/admin/overtime/:id/approve', adminAuthentication, approveOvertime);
router.patch('/admin/overtime/:id/reject', adminAuthentication, rejectOvertime);

module.exports = router;