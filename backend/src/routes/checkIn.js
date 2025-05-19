const express = require('express');
const router = express.Router();
const {
  getCheckIns,
  markPresent,
  unmarkPresent,
  getPendingRequests,
  processRequest
} = require('../controllers/checkInController');

const {
  adminAuthentication,
  userAuthentication
} = require('../Middleware/authVerification');

// For regular users
router.post('/add', userAuthentication, markPresent);
router.get('/', userAuthentication, getCheckIns);
router.delete('/', userAuthentication, unmarkPresent);

// Admin routes
router.get('/pending', adminAuthentication, getPendingRequests);
router.patch('/:requestId/:action', adminAuthentication, processRequest);

module.exports = router;
