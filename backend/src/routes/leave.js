const {
  createLeave,
  getMyLeaves,
  approveLeave,
  rejectLeave,
  cancelLeave,
  getLeaveById,
<<<<<<< HEAD
  getPendingLeaves

} = require('../controllers/leaveController.js');
const {   
    adminAuthentication,
    userAuthentication 
} = require('../Middleware/authVerification.js');

const router = require("express").Router();
router.post('/add', userAuthentication, createLeave);
router.get('/my-leaves', userAuthentication, getMyLeaves);
router.get('/pending', adminAuthentication, getPendingLeaves);
router.patch('/:id/approve', adminAuthentication, approveLeave);
router.patch('/:id/reject', adminAuthentication, rejectLeave);
router.get('/:id', userAuthentication, getLeaveById);
router.delete('/:id', userAuthentication, cancelLeave);

module.exports = router;
=======
  getPendingLeaves,
  getLeaveRequests
} = require('../controllers/leaveController.js');

const router = require("express").Router();
const {   
  adminAuthentication,
  userAuthentication 
} = require('../Middleware/authVerification.js');

// Employee routes
router.post('/add', userAuthentication, createLeave);
router.get('/my-leaves', userAuthentication, getMyLeaves);
router.get('/:id', userAuthentication, getLeaveById);
router.delete('/:id', userAuthentication, cancelLeave);

// Admin routes
router.get('/admin/all', adminAuthentication, getLeaveRequests);
router.get('/admin/pending', adminAuthentication, getPendingLeaves);
router.patch('/admin/:id/approve', adminAuthentication, approveLeave);
router.patch('/admin/:id/reject', adminAuthentication, rejectLeave);

module.exports = router;
>>>>>>> main
