// routes/holidayRoutes.js
const express = require('express');
const router = express.Router();
const {
  syncHolidays,
  syncMultipleYears,
  getHolidaysByYear,
  addHoliday,
  deleteHoliday
} = require('../controllers/holidayController');
const { userAuthentication, adminAuthentication } = require('../Middleware/authVerification');

// Public routes (any authenticated user)
router.get('/year/:year', userAuthentication, getHolidaysByYear);

// Admin only routes
router.post('/sync/:year', adminAuthentication, syncHolidays);
router.post('/sync-multiple', adminAuthentication, syncMultipleYears);
router.post('/add', adminAuthentication, addHoliday);
router.delete('/:id', adminAuthentication, deleteHoliday);

module.exports = router;