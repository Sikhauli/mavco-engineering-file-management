
const {
    getEmployeePayslips
} = require("../controllers/payslipsController");

const router = require("express").Router();

const {
    adminAuthentication,
    userAuthentication,
} = require("../Middleware/authVerification");

router.get('/payslips', userAuthentication, getEmployeePayslips);

module.exports = router;
