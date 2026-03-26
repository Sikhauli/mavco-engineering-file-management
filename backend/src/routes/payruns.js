const express = require('express');
const router = express.Router();
const controller = require('../controllers/payrunController');
const { 
  payrunRateLimit, 
  sensitiveOperationLimit, 
  validatePayrunIntegrity,
  auditLog, 
} = require('../Middleware/payrunSecurity');
const {
  userAuthentication,
  adminAuthentication
} = require("../Middleware/authVerification")

// All routes require authentication
router.use(userAuthentication);

// SARS Tax Information (Admin only)
router.get('/sars/tax-info', adminAuthentication, controller.getSARSTaxInfo);
router.post('/sars/refresh', adminAuthentication, controller.refreshSARSTaxData);

// Payrun CRUD with rate limiting
router.get('/', payrunRateLimit, controller.getPayruns);
router.post('/', payrunRateLimit, auditLog('create'), controller.createPayrun);
router.get('/:id', payrunRateLimit, validatePayrunIntegrity, controller.getPayrun);
router.delete('/:id', adminAuthentication, auditLog('delete'), controller.deletePayrun);

// Calculation workflows
router.post('/:id/calculate', sensitiveOperationLimit, auditLog('calculate'), controller.calculatePayrun);
router.post('/:id/refresh-data', adminAuthentication, controller.refreshIntegrationData);
router.post('/:id/employees/:empId/recalculate', sensitiveOperationLimit, controller.recalculateEmployee);

// Approval workflow
router.post('/:id/submit', adminAuthentication, auditLog('submit'), controller.submitForApproval);
router.post('/:id/approve', adminAuthentication, sensitiveOperationLimit, auditLog('approve'), controller.approvePayrun);
router.post('/:id/process', adminAuthentication, sensitiveOperationLimit, auditLog('process'), controller.processPayrun);

// Compliance
router.get('/compliance/emp501', adminAuthentication, controller.generateEMP501);

// Exports
router.get('/:id/export/eft', adminAuthentication, controller.exportEFT);
router.get('/:id/export/csv', adminAuthentication, controller.exportBatchCSV);

// Payments
router.post('/:id/disburse/wallets', adminAuthentication, sensitiveOperationLimit, auditLog('disburse'), controller.disburseWallets);
router.post('/:id/mark-paid', adminAuthentication, controller.markPaid);

// Availability check
router.get('/availability/check', controller.checkAvailability);

// Feature flag routes (admin only)
router.put('/feature-flags', adminAuthentication, controller.updateFeatureFlags);
router.put('/feature-flags/timesheets', adminAuthentication, controller.toggleTimesheets);
router.put('/feature-flags/leave', adminAuthentication, controller.toggleLeave);
router.put('/feature-flags/overtime', adminAuthentication, controller.toggleOvertime);
router.put('/feature-flags/leave-types', adminAuthentication, controller.configureLeaveTypes);
router.put('/feature-flags/overtime-rates', adminAuthentication, controller.configureOvertimeRates);
router.get('/feature-flags', adminAuthentication, controller.getFeatureFlags);


module.exports = router;