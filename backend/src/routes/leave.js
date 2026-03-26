const {
  createLeave,
  getMyLeaves,
  approveLeave,
  rejectLeave,
  cancelLeave,
  getLeaveById,
  getPendingLeaves,
  getLeaveRequests,
  getLeaveBalance
} = require('../controllers/leaveController.js');

const router = require("express").Router();
const {   
  adminAuthentication,
  userAuthentication 
} = require('../Middleware/authVerification.js');

// Employee routes
router.post('/add', userAuthentication, createLeave);
router.get('/my-leaves', userAuthentication, getMyLeaves);
router.get('/balance/:id', userAuthentication, getLeaveBalance);
router.get('/:id', userAuthentication, getLeaveById);
router.delete('/:id', userAuthentication, cancelLeave);

// Admin routes
router.get('/admin/all', adminAuthentication, getLeaveRequests);
router.get('/admin/pending', adminAuthentication, getPendingLeaves);
router.patch('/admin/:id/approve', adminAuthentication, approveLeave);
router.patch('/admin/:id/reject', adminAuthentication, rejectLeave);

module.exports = router;
