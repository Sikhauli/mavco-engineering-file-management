const {
  createLeave,
  getMyLeaves,
  approveLeave,
  rejectLeave,
  cancelLeave,
  getLeaveById,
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
