const express = require("express");
const {
  getPayruns,
  getPayrun,
  deletePayrun,
  createPayrun,
  calculatePayrun,
  submitForApproval,
  approvePayrun,
  processPayrun,
  exportEFT,
  exportBatchCSV,
  disburseWallets,
  markPaid,
  addEmployeeEarning,
  updateEmployeeEarning,
  deleteEmployeeEarning,
  addEmployeeDeduction,
  updateEmployeeDeduction,
  deleteEmployeeDeduction,
  checkAvailability,
} = require('../controllers/payrunController.js')

const {
  adminAuthentication,
  userAuthentication,
} = require("../Middleware/authVerification");

const router = express.Router();

router.get('/', userAuthentication, getPayruns);
router.get('/:id', userAuthentication, getPayrun);
router.delete('/:id', userAuthentication, deletePayrun);
router.post('/', adminAuthentication,  createPayrun);
router.post('/:id/calculate', adminAuthentication, calculatePayrun);
router.post('/:id/submit', adminAuthentication, submitForApproval);
router.post('/:id/approve', adminAuthentication, approvePayrun);
router.post('/:id/process', adminAuthentication, processPayrun);
router.get('/:id/export/eft', adminAuthentication, exportEFT);
router.get('/:id/export/csv', adminAuthentication, exportBatchCSV);
router.post('/:id/disburse/wallets', adminAuthentication, disburseWallets);
router.post('/:id/mark-paid', adminAuthentication, markPaid);

// Availability check
router.get('/availability/check', userAuthentication, checkAvailability);

// Line-item management
router.post('/:id/employees/:empId/earnings', adminAuthentication, addEmployeeEarning);
router.put('/:id/employees/:empId/earnings/:earningId', adminAuthentication, updateEmployeeEarning);
router.delete('/:id/employees/:empId/earnings/:earningId', adminAuthentication, deleteEmployeeEarning);
router.post('/:id/employees/:empId/deductions', adminAuthentication, addEmployeeDeduction);
router.put('/:id/employees/:empId/deductions/:deductionId', adminAuthentication, updateEmployeeDeduction);
router.delete('/:id/employees/:empId/deductions/:deductionId', adminAuthentication, deleteEmployeeDeduction);

module.exports = router;
