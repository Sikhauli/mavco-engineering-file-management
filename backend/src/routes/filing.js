// routes/filing.js
const express = require('express'); 
const {
  getFilingPeriods,
  generateEMP201,
  generateIRP5
} = require('../controllers/filingController.js')

const router = express.Router();

router.get('/periods', getFilingPeriods);
router.post('/emp201', generateEMP201);
router.post('/irp5', generateIRP5);

module.exports = router;
