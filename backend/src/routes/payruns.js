const express = require("express");
const {
  getPayruns,
  getPayrun,
  createPayrun,
  calculatePayrun,
  submitForApproval,
  approvePayrun,
  processPayrun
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

module.exports = router;
