const express = require('express');
const {
    getPayrollSummary,
    getTaxSummary
} = require('../controllers/reportController');

const {
  adminAuthentication,
  userAuthentication,
} = require("../Middleware/authVerification");

const router = express.Router();

router.get('/payroll-summary', userAuthentication, getPayrollSummary);
router.get('/tax-summary', userAuthentication, getTaxSummary);

module.exports = router;
