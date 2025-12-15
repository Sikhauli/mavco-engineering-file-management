const express = require('express');
const {
  // Main filing functions
  getFilingPeriods,
  generateEMP201,
  generateIRP5,
  downloadEMP201,
  downloadIRP5,
  submitEMP201,
  getSingleFiling,
  getFilingHistory,
  
  // Employee-specific functions
  getMyIRP5,
  getMyFilingHistory,
  
  // Admin management functions
  getFilingById,
  generateBulkIRP5,
  getQuarterlyReports,
  updateFilingStatus,
  deleteFiling,
  
  // Middleware and validation
  validateEMP201,
  validateIRP5,
  validateSubmitEMP201,
  errorHandler
} = require('../controllers/filingController');

const {
  adminAuthentication,
  userAuthentication,
} = require("../Middleware/authVerification");

const router = express.Router();

// ===== PUBLIC ROUTES =====
// Note: In production, you might want to protect these too
router.get('/periods', userAuthentication, getFilingPeriods);

// ===== USER ROUTES (Employees) =====
router.get('/my/irp5', userAuthentication, getMyIRP5);
router.get('/my/filings', userAuthentication, getMyFilingHistory);

// ===== MANAGER ROUTES =====
router.get('/filings', adminAuthentication, getFilingHistory);
router.get('/filings/:id', userAuthentication, getSingleFiling);
router.get('/emp201/download', adminAuthentication, downloadEMP201);
router.get('/irp5/download', adminAuthentication, downloadIRP5);

// ===== ADMIN ROUTES =====

// EMP201 Management
router.post('/emp201/generate', adminAuthentication, validateEMP201, generateEMP201);
router.post('/emp201/submit', adminAuthentication, validateSubmitEMP201, submitEMP201);
router.get('/emp201/download', adminAuthentication, downloadEMP201);

// IRP5 Management
router.post('/irp5/generate', adminAuthentication, validateIRP5, generateIRP5);
router.post('/irp5/bulk-generate', adminAuthentication, generateBulkIRP5);
router.get('/irp5/download', adminAuthentication, downloadIRP5);

// Filing Management
router.get('/filings', adminAuthentication, getFilingHistory);
router.get('/filings/:id', adminAuthentication, getFilingById);
router.put('/filings/:id/status', adminAuthentication, updateFilingStatus);
router.delete('/filings/:id', adminAuthentication, deleteFiling);

// Reports & Analytics
router.get('/admin/reports/quarterly', adminAuthentication, getQuarterlyReports);

// ===== ERROR HANDLING =====
router.use(errorHandler);

module.exports = router;