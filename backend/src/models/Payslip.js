
const mongoose = require('mongoose');

const payslipSchema = new mongoose.Schema({
  // References
  payrun: { type: mongoose.Schema.Types.ObjectId, ref: 'Payrun', required: true },
  employee: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'employeeModel' },
  employeeModel: { type: String, required: true, enum: ['User', 'Learner'] },
  company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: false },
  
  // Period
  period: {
    startDate: Date,
    endDate: Date,
    payDate: Date,
    workingDays: Number,
    taxYear: String,
    taxMonth: Number
  },
  
  // Detailed earnings
  earnings: {
    basic: { type: Number, default: 0 },
    basicDetails: {
      annualSalary: Number,
      daysWorked: Number,
      dailyRate: Number
    },
    overtime: { type: Number, default: 0 },
    overtimeDetails: [{
      date: String,
      hours: Number,
      rate: Number,
      amount: Number,
      type: String
    }],
    allowances: { type: Number, default: 0 },
    allowanceDetails: [{
      type: String,
      amount: Number,
      taxable: Boolean
    }],
    bonus: { type: Number, default: 0 },
    leavePayout: { type: Number, default: 0 },
    other: { type: Number, default: 0 },
    total: { type: Number, default: 0 }
  },
  
  // Detailed deductions
  deductions: {
    paye: { type: Number, default: 0 },
    payeDetails: {
      annualEquivalent: Number,
      grossTax: Number,
      rebates: Number,
      netTax: Number,
      taxBracket: String
    },
    uif: { type: Number, default: 0 },
    pension: { type: Number, default: 0 },
    pensionDetails: {
      employeeContribution: Number,
      employerContribution: Number,
      totalContribution: Number
    },
    medicalAid: { type: Number, default: 0 },
    medicalAidDetails: {
      employeeContribution: Number,
      employerContribution: Number,
      dependents: Number,
      taxCredits: Number
    },
    loans: { type: Number, default: 0 },
    other: { type: Number, default: 0 },
    total: { type: Number, default: 0 }
  },
  
  // Employer costs
  employerContributions: {
    pension: { type: Number, default: 0 },
    uif: { type: Number, default: 0 },
    sdl: { type: Number, default: 0 },
    other: { type: Number, default: 0 },
    total: { type: Number, default: 0 }
  },
  
  // Final totals
  totals: {
    gross: { type: Number, default: 0 },
    taxable: { type: Number, default: 0 },
    deductions: { type: Number, default: 0 },
    net: { type: Number, default: 0 },
    costToCompany: { type: Number, default: 0 }
  },
  
  // Year to date
  ytd: {
    gross: { type: Number, default: 0 },
    taxable: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    net: { type: Number, default: 0 },
    pension: { type: Number, default: 0 },
    uif: { type: Number, default: 0 }
  },
  
  // Tax details
  taxDetails: {
    taxYear: String,
    taxMonth: Number,
    annualEquivalent: Number,
    taxBracket: String,
    effectiveRate: Number,
    rebatesApplied: Number
  },
  
  // Integration references
  references: {
    timesheets: [mongoose.Schema.Types.ObjectId],
    leaveRecords: [mongoose.Schema.Types.ObjectId],
    overtimeRecords: [mongoose.Schema.Types.ObjectId]
  },
  
  // Delivery status
  delivery: {
    emailSent: { type: Boolean, default: false },
    emailSentAt: Date,
    smsSent: { type: Boolean, default: false },
    smsSentAt: Date,
    portalAvailable: { type: Boolean, default: true }
  },
  
  // Security
  accessCode: String, // For employee portal access
  viewedAt: Date,
  downloadedAt: Date,
  
  // PDF generation
  pdfGenerated: { type: Boolean, default: false },
  pdfPath: String,
  
  // Status
  status: {
    type: String,
    enum: ['draft', 'final', 'corrected', 'void'],
    default: 'draft'
  },
  voidReason: String,
  correctedFrom: { type: mongoose.Schema.Types.ObjectId, ref: 'Payslip' }
}, {
  timestamps: true
});

// Indexes
payslipSchema.index({ employee: 1, 'period.payDate': -1 });
payslipSchema.index({ payrun: 1 });
payslipSchema.index({ company: 1, 'period.taxYear': 1 });

// Generate access code before save
payslipSchema.pre('save', function(next) {
  if (!this.accessCode) {
    this.accessCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  }
  next();
});

module.exports = mongoose.model('Payslip', payslipSchema);