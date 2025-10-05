const express = require('express');
const {
  getPayrollSummary,
  getEmployeeEarnings,
  getTaxLiability,
} = require('../controllers/reportsController');

const { userAuthentication } = require('../Middleware/authVerification');

const {
  adminAuthentication,
  userAuthentication,
} = require("../Middleware/authVerification");

const router = express.Router();

// Payroll analytics
router.get('/payroll-summary', userAuthentication, getPayrollSummary);
router.get('/employee-earnings', userAuthentication, getEmployeeEarnings);
router.get('/tax-liability', userAuthentication, getTaxLiability);

// Backward-compatible alias
router.get('/tax-summary', userAuthentication, getTaxLiability);

module.exports = router;
