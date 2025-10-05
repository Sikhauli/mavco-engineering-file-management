const express = require("express");
const {
  getPayruns,
  getPayrun,
  createPayrun,
  calculatePayrun,
  submitForApproval,
  approvePayrun,
  processPayrun,
  exportEFT,
  exportBatchCSV,
  disburseWallets,
  markPaid,
} = require('../controllers/payrunController.js')

const {
  adminAuthentication,
  userAuthentication,
} = require("../Middleware/authVerification");

const router = express.Router();

router.get('/', userAuthentication, getPayruns);
router.get('/:id', userAuthentication, getPayrun);
router.post('/', adminAuthentication,  createPayrun);
router.post('/:id/calculate', adminAuthentication, calculatePayrun);
router.post('/:id/submit', adminAuthentication, submitForApproval);
router.post('/:id/approve', adminAuthentication, approvePayrun);
router.post('/:id/process', adminAuthentication, processPayrun);
router.get('/:id/export/eft', adminAuthentication, exportEFT);
router.get('/:id/export/csv', adminAuthentication, exportBatchCSV);
router.post('/:id/disburse/wallets', adminAuthentication, disburseWallets);
router.post('/:id/mark-paid', adminAuthentication, markPaid);

module.exports = router;
