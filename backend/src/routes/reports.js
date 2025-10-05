const express = require('express');
const {
    getPayrollSummary,
    getTaxSummary
} = require('../controllers/reportController');

const router = express.Router();

router.get('/payroll-summary', getPayrollSummary);
router.get('/tax-summary', getTaxSummary);

module.exports = router;
