const mongoose = require('mongoose');

const payslipSchema = new mongoose.Schema({
<<<<<<< HEAD
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  s3Key: {
    type: String,
    required: true
  },
  fileName: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  month: {
    type: Number,
    required: true
  },
  year: {
    type: Number,
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Payslip', payslipSchema);
=======
  payrun: { type: mongoose.Schema.Types.ObjectId, ref: 'Payrun', required: true },
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  // company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  period: { startDate: Date, endDate: Date },
  earnings: [{ type: String, amount: Number, description: String, currency: { type: String, default: 'ZAR' } }],
  deductions: [{ type: String, amount: Number, description: String, currency: { type: String, default: 'ZAR' } }],
  totals: {
    gross: Number,
    deductions: Number,
    net: Number,
    currency: { type: String, default: 'ZAR' },
    employerContributions: Number
  },
  ytdTotals: { // Enhanced
    gross: Number,
    deductions: Number,
    net: Number,
    currency: { type: String, default: 'ZAR' }
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Payslip', payslipSchema);
>>>>>>> main
