const {
    getPayrollTotals,
    calculateTableTotals,
    getSettings,
    updateSettings,
    getAllCompanyPayrolls, 
    getUserPayslipsFun
} = require('../controllers/payrollController');
const {
    adminAuthentication,
    userAuthentication,
} = require("../Middleware/authVerification");
const router = require("express").Router();

router.get('/payments', adminAuthentication,  getPayrollTotals);

router.get('/payroll-table', adminAuthentication, calculateTableTotals)

router.get('/settings', adminAuthentication, getSettings)

router.patch('/update_settings', adminAuthentication, updateSettings)

router.get('/', adminAuthentication, getAllCompanyPayrolls);

// Get user payslips
router.get('/payslips/:id', userAuthentication, getUserPayslipsFun);

module.exports = router;