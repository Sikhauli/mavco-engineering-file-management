const mongoose = require('mongoose');

const earningSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['basic', 'overtime', 'bonus', 'allowance', 'commission', 'other'],
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: [0, "Amount must be positive"]
  },
  description: String,
  rate: Number,
  hours: Number
});

const deductionSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['tax', 'uif', 'sdl', 'pension', 'medical', 'loan', 'other'],
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  description: String,
  isPercentage: Boolean,
  percentage: Number
});

const employeePayrollSchema = new mongoose.Schema({
  role: {
   type: String,
   required: true,
   enum: ["User", "Learner"], // must match Mongoose model names
  },
    employee: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: "role", // dynamically reference Employee or Learner
  },
  earnings: [earningSchema],
  deductions: [deductionSchema],
  totals: {
    gross: {
      type: Number,
      default: 0
    },
    deductions: {
      type: Number,
      default: 0
    },
    net: {
      type: Number,
      default: 0
    },
    employerContributions: {
      type: Number,
      default: 0
    },
    employerRelief: {
      type: Number,
      default: 0
    }
  }
});

const payrunSchema = new mongoose.Schema({
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    // required: true
  },
  name: {
    type: String,
    required: true
  },
  payPeriod: {
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    payDate: {
      type: Date,
      required: true
    }
  },
  status: {
    type: String,
    enum: ['draft', 'pending_approval', 'approved', 'processed', 'paid', 'cancelled'],
    default: 'draft'
  },
  employees: [employeePayrollSchema],
  totals: {
    totalGross: {
      type: Number,
      default: 0
    },
    totalDeductions: {
      type: Number,
      default: 0
    },
    totalNet: {
      type: Number,
      default: 0
    },
    totalEmployer: {
      type: Number,
      default: 0
    },
    totalEmployerRelief: {
      type: Number,
      default: 0
    },
    employeeCount: {
      type: Number,
      default: 0
    }
  },
  notes: String,
  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  processedAt: Date,
  approvedAt: Date,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Calculate totals before saving
payrunSchema.pre('save', function(next) {
  if (this.employees && this.employees.length > 0) {
    this.totals.totalGross = this.employees.reduce((sum, emp) => sum + (emp.totals.gross || 0), 0);
    this.totals.totalDeductions = this.employees.reduce((sum, emp) => sum + (emp.totals.deductions || 0), 0);
    this.totals.totalNet = this.employees.reduce((sum, emp) => sum + (emp.totals.net || 0), 0);
    this.totals.totalEmployer = this.employees.reduce((sum, emp) => sum + (emp.totals.employerContributions || 0), 0);
    this.totals.totalEmployerRelief = this.employees.reduce((sum, emp) => sum + (emp.totals.employerRelief || 0), 0);
    this.totals.employeeCount = this.employees.length;
  }
  next();
});

module.exports = mongoose.model("Payrun", payrunSchema);