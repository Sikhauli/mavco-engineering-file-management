const {
    getPayrollTotals,
    calculateTableTotals,
    getSettings,
    updateSettings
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



module.exports = router;