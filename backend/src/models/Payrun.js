const mongoose = require('mongoose');

const earningSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['basic', 'overtime', 'bonus', 'allowance', 'commission', 'stipend', 'other'],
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
    enum: ['tax', 'uif', 'sdl', 'pension', 'medical', 'loan', 'leave', 'other'],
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
  try {
    if (Array.isArray(this.employees) && this.employees.length > 0) {
      const sums = this.employees.reduce((acc, emp) => {
        acc.gross += Number(emp?.totals?.gross || 0);
        acc.deductions += Number(emp?.totals?.deductions || 0);
        acc.net += Number(emp?.totals?.net || 0);
        acc.employer += Number(emp?.totals?.employerContributions || 0);
        acc.relief += Number(emp?.totals?.employerRelief || 0);
        return acc;
      }, { gross: 0, deductions: 0, net: 0, employer: 0, relief: 0 });

      this.totals.totalGross = Number(sums.gross.toFixed(2));
      this.totals.totalDeductions = Number(sums.deductions.toFixed(2));
      this.totals.totalNet = Number(sums.net.toFixed(2));
      this.totals.totalEmployer = Number(sums.employer.toFixed(2));
      this.totals.totalEmployerRelief = Number(sums.relief.toFixed(2));
      this.totals.employeeCount = this.employees.length;
    }
  } catch (e) {
    // swallow and continue; controller/service will set totals as well
  }
  next();
});

module.exports = mongoose.model("Payrun", payrunSchema);