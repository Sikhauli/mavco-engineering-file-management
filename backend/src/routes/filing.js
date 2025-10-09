// routes/filing.js
const express = require('express'); 
const {
  getFilingPeriods,
  generateEMP201,
  generateIRP5,
  downloadEMP201,
  downloadIRP5,
} = require('../controllers/filingController.js')

const {
  adminAuthentication,
  userAuthentication,
} = require("../Middleware/authVerification");

const router = express.Router();

router.get('/periods', userAuthentication, getFilingPeriods);
router.post('/emp201', adminAuthentication, generateEMP201);
router.post('/irp5', adminAuthentication, generateIRP5);
router.get('/emp201/download', adminAuthentication, downloadEMP201);
router.get('/irp5/download', adminAuthentication, downloadIRP5);

module.exports = router;
