// routes/filing.js
const express = require('express'); 
const {
  getFilingPeriods,
  generateEMP201,
  generateIRP5
} = require('../controllers/filingController.js')
const { userAuthentication, adminAuthentication } = require('../Middleware/authVerification');

const {
  adminAuthentication,
  userAuthentication,
} = require("../Middleware/authVerification");

const router = express.Router();

router.get('/periods', userAuthentication, getFilingPeriods);
router.post('/emp201', adminAuthentication, generateEMP201);
router.post('/irp5', adminAuthentication, generateIRP5);

module.exports = router;
