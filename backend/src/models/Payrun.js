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
    enum: ['tax', 'uif', 'sdl', 'pension', 'medical', 'loan', 'leave', 'paye', 'other'],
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
    required: true
  },
  name: {
    type: String,
    required: true
  },
  frequency: {
    type: String,
    enum: ['monthly', 'weekly', 'biweekly'],
    default: 'monthly',
    required: true
  },
  payDay: {
    type: String,
    // For monthly: day of month (1-31), for weekly: weekday name, for biweekly: always 'friday'
    required: false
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
    enum: ['draft', 'pending_approval', 'approved', 'processed','on_going', 'paid', 'cancelled', 'held'],
    default: 'draft'
  },
  holdReason: {
    type: String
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
  taxYear: {
    year: Number,
    assessmentYear: String,
    sarsDataVersion: Date
  },
  
  enterpriseTotals: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  stages: {
    dataCollection: {
      completed: Boolean,
      at: Date,
      by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
    },
    calculation: {
      completed: Boolean,
      at: Date,
      by: { type: mongoose.Schema.Types.Mixed, ref: 'User' }
    },
    review: {
      completed: Boolean,
      at: Date,
      by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
    },
    approval: {
      completed: Boolean,
      at: Date,
      by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
    },
    paymentProcessing: {
      completed: Boolean,
      at: Date,
      by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
    }
  },
  compliance: {
    emp501Generated: { type: Boolean, default: false },
    emp501File: String,
    emp201Generated: { type: Boolean, default: false },
    emp201File: String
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

// Helper function to calculate payday based on frequency and payDay configuration
payrunSchema.statics.calculatePayday = function(startDate, frequency, payDay) {
  if (!startDate || !frequency) return null;
  
  const start = new Date(startDate);
  if (isNaN(start.getTime())) return null;
  
  let payDate = new Date(start);
  
  switch (frequency) {
    case 'monthly':
      if (payDay && !isNaN(parseInt(payDay))) {
        // Use specific day of month (1-31)
        const day = parseInt(payDay);
        const year = start.getFullYear();
        const month = start.getMonth();
        const lastDay = new Date(year, month + 1, 0).getDate();
        const actualDay = Math.min(day, lastDay);
        payDate = new Date(year, month, actualDay);
      } else {
        // Default to last day of the month
        const lastDay = new Date(start.getFullYear(), start.getMonth() + 1, 0);
        payDate = new Date(lastDay);
      }
      break;
      
    case 'weekly':
      if (payDay && typeof payDay === 'string') {
        // Use specific weekday
        const weekdays = {
          monday: 1,
          tuesday: 2,
          wednesday: 3,
          thursday: 4,
          friday: 5
        };
        const targetDay = weekdays[payDay.toLowerCase()] || 1;
        const currentDay = start.getDay();
        let daysToAdd = (targetDay - currentDay + 7) % 7;
        if (daysToAdd === 0) daysToAdd = 7;
        payDate.setDate(start.getDate() + daysToAdd);
      } else {
        // Default to same day of week as start date (Monday to Friday)
        const dayOfWeek = start.getDay();
        if (dayOfWeek === 0) { // Sunday
          payDate.setDate(start.getDate() + 1); // Move to Monday
        } else if (dayOfWeek === 6) { // Saturday
          payDate.setDate(start.getDate() - 1); // Move to Friday
        }
      }
      break;
      
    case 'biweekly':
      // For bi-weekly, always use Friday (payDay is ignored, always 'friday')
      const daysUntilFriday = (5 - start.getDay() + 7) % 7;
      payDate = new Date(start);
      payDate.setDate(start.getDate() + daysUntilFriday);
      // If it's the same week, add 14 days to get the 2nd Friday
      if (daysUntilFriday === 0) {
        payDate.setDate(payDate.getDate() + 14);
      } else {
        payDate.setDate(payDate.getDate() + 7);
      }
      break;
      
    default:
      return null;
  }
  
  return payDate;
};

// recalculateTotals method to schema
payrunSchema.methods.recalculateTotals = function() {
  if (this.enterpriseTotals) {
    this.totals = {
      totalGross: this.enterpriseTotals.totalGrossEarnings || 0,
      totalDeductions: this.enterpriseTotals.totalDeductions || 0,
      totalNet: this.enterpriseTotals.totalNetPay || 0,
      totalEmployer: this.enterpriseTotals.totalEmployerContributions || 0,
      totalEmployerRelief: this.enterpriseTotals.totalETIUtilized || 0,
      employeeCount: this.enterpriseTotals.employeeCount || 0
    };
  }
};

// Calculate totals before saving
payrunSchema.pre('save', function(next) {
  try {
    // Calculate totals from employees for gross, deductions, net, employer
    if (Array.isArray(this.employees) && this.employees.length > 0) {
      const sums = this.employees.reduce((acc, emp) => {
        acc.gross += Number(emp?.totals?.gross || 0);
        acc.deductions += Number(emp?.totals?.deductions || 0);
        acc.net += Number(emp?.totals?.net || 0);
        acc.employer += Number(emp?.totals?.employerContributions || 0);
        // Don't sum relief - it's 0 per employee
        return acc;
      }, { gross: 0, deductions: 0, net: 0, employer: 0 });

      this.totals.totalGross = Number(sums.gross.toFixed(2));
      this.totals.totalDeductions = Number(sums.deductions.toFixed(2));
      this.totals.totalNet = Number(sums.net.toFixed(2));
      this.totals.totalEmployer = Number(sums.employer.toFixed(2));
      this.totals.employeeCount = this.employees.length;
    }
    
    // IMPORTANT: Get relief from enterpriseTotals (set by applyETI)
    if (this.enterpriseTotals) {
      // Use enterpriseTotals for employer contributions if available
      if (this.enterpriseTotals.totalEmployerContributions) {
        this.totals.totalEmployer = Number(this.enterpriseTotals.totalEmployerContributions.toFixed(2));
      }
      // Set relief from ETI utilized
      this.totals.totalEmployerRelief = Number(this.enterpriseTotals.totalETIUtilized || 0).toFixed(2);
    }
  } catch (e) {
    console.error('Error in payrun pre-save hook:', e);
  }
  next();
});

module.exports = mongoose.model("Payrun", payrunSchema);