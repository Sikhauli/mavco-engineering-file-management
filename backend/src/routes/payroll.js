const express = require('express');
const Payslip = require('../models/Payslip');
const { userAuthentication } = require('../Middleware/authVerification');

const router = express.Router();

// Get current user's payslips
router.get('/payslips/my-payslips', userAuthentication, async (req, res) => {
  try {
    const { page = 1, limit = 12 } = req.query;
    const payslips = await Payslip.find({ employee: req.user._id })
      .sort({ 'period.startDate': -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    const total = await Payslip.countDocuments({ employee: req.user._id });
    res.json({ payslips, totalPages: Math.ceil(total / limit), currentPage: page, total });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
