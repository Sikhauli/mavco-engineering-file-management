const express = require('express');
const Payslip = require('../models/Payslip');
const { userAuthentication } = require('../Middleware/authVerification');
const sendEmail = require('../utils/emailHandler');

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

// Email a payslip to an employee
router.post('/payslips/:id/email', userAuthentication, async (req, res) => {
  try {
    const payslip = await Payslip.findById(req.params.id).populate('employee');
    if (!payslip) return res.status(404).json({ message: 'Payslip not found' });
    if (payslip.employee._id.toString() !== req.user._id.toString() && req.user.type !== 'ADMIN' && req.user.type !== 'SUPER-ADMIN' && req.user.type !== 'FINANCE') {
      return res.status(403).json({ message: 'Access denied' });
    }
    const to = payslip.employee.email;
    const subject = `Payslip - ${new Date(payslip.period.startDate).toLocaleDateString()}`;
    const html = `<p>Dear ${payslip.employee.firstName || payslip.employee?.personalDetails?.firstName},</p><p>Your payslip is ready.</p>`;
    await sendEmail(to, subject, html);
    res.json({ message: 'Payslip emailed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
