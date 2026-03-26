const mongoose = require('mongoose');

const filingSchema = new mongoose.Schema({
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  type: {
    type: String,
    enum: ['EMP201', 'IRP5'],
    required: true
  },
  period: {
    type: String, // Format: YYYY-MM
    required: function() { return this.type === 'EMP201'; }
  },
  taxYear: {
    type: String, // Format: YYYY
    required: function() { return this.type === 'IRP5'; }
  },
  status: {
    type: String,
    enum: ['generated', 'submitted', 'filed', 'rejected'],
    default: 'generated'
  },
  totals: {
    // EMP201 totals
    totalEmployees: Number,
    totalGross: Number,
    totalPAYE: Number,
    totalUIF: Number,
    totalSDL: Number,
    totalEmployerUIF: Number,
    totalEmployerSDL: Number,
    totalNet: Number,
    totalLiability: Number
  },
  data: {
    // IRP5 data
    employee: {
      name: String,
      idNumber: String,
      taxNumber: String,
      address: Object
    },
    employer: {
      name: String,
      taxNumber: String,
      address: Object
    },
    taxYear: String,
    annualTotals: Object,
    payslips: Array
  },
  submissionData: {
    // SARS submission details
    referenceNumber: String,
    submissionDate: Date,
    response: Object
  },
  generatedAt: {
    type: Date,
    default: Date.now
  },
  submittedAt: Date,
  filedAt: Date
}, {
  timestamps: true
});

// Index for efficient queries
filingSchema.index({ company: 1, period: 1, type: 1 });
filingSchema.index({ employee: 1, taxYear: 1, type: 1 });

module.exports = mongoose.model('Filing', filingSchema);