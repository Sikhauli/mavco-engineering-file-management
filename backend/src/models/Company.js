const mongoose = require("mongoose");

const companySchema = new mongoose.Schema({
<<<<<<< HEAD
  // Basic Company Info
  name: { 
    type: String, 
    required: true 
  },
  email: { 
    type: String, 
    required: true 
  },
  leaveDays: { 
    type: Number, 
    default: 25 
  },
  createdBy: { 
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User' 
  },
  
  // Payment Settings
  paymentSettings: {
    payDay: {
      type: Number, 
      min: 1, 
      max: 31, 
      default: 25 
    },
    paymentMethod: {
      type: String,
      enum: ['direct-deposit', 'check', 'cash', 'bank-transfer'],
      default: 'direct-deposit'
    },
    bankDetails: {
      bankName: String,
      accountNumber: String,
      routingNumber: String,
      swiftCode: String
    },
    payrollSchedule: {
      type: String,
      enum: ['weekly', 'bi-weekly', 'semi-monthly', 'monthly'],
      default: 'monthly'
    },
    firstPayrollMonth: {
      type: String,
      enum: ['January', 'February', 'March', 'April', 'May', 'June', 
             'July', 'August', 'September', 'October', 'November', 'December'],
      default: 'January'
    },
    payPeriod: {
      type: String,
      enum: ['calendar-month', '4-week', 'custom'],
      default: 'calendar-month'
    }
  },
  
  // Tax Settings
  taxSettings: {
    taxYear: {
      type: String,
      default: '2023/2024'
    },
    taxId: String,
    taxFilingState: String,
    uifNumber: String,
    sarsNumber: String,
    uifEnabled: {
      type: Boolean,
      default: true
    },
    uifRate: {
      type: Number,
      min: 0,
      max: 10,
      default: 1.0
    },
    // 
    uifEmployerContributionEnabled: {
      type: Boolean,
      default: true
    },
    uifEmployerContributionRate: {
      type: Number,
      min: 0,
      max: 10,
      default: 1.0
    },
    // 
    sdlEnabled: {
      type: Boolean,
      default: true
    },
    sdlRate: {
      type: Number,
      min: 0,
      max: 10,
      default: 0.5
    },
    financialYearStart: {
      type: Number, 
      min: 1, 
      max: 12, 
      default: 3 
    }
  },
  
  // Compensation Settings
  compensationSettings: {
    overtimeRate: {
      type: Number,
      min: 1,
      max: 2,
      default: 1.5
    },
    doubleTimeRate: {
      type: Number,
      min: 1.5,
      max: 3,
      default: 2.0
    },
    holidayRate: {
      type: Number,
      min: 1.5,
      max: 3,
      default: 2.5
    },
    minimumWage: {
      type: Number,
      min: 0,
      default: 2500.00
    }
  },
  
  // Deductions & Benefits
  deductionsSettings: {
    medicalAidEnabled: {
      type: Boolean,
      default: false
    },
    medicalAidContribution: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    retirementEnabled: {
      type: Boolean,
      default: true
    },
    retirementContribution: {
      type: Number,
      min: 0,
      max: 100,
      default: 5.0
    }
  },
  
  // Employee Access
  employeeAccessSettings: {
    canViewPayslips: {
      type: Boolean,
      default: true
    },
    canViewTaxDocs: {
      type: Boolean,
      default: false
    },
    canRequestOvertime: {
      type: Boolean,
      default: true
    },
    canUpdateBankDetails: {
      type: Boolean,
      default: false
    }
  },
  
  // Advanced Settings
  advancedSettings: {
    autoCalculateTax: {
      type: Boolean,
      default: true
    },
    prorateSalaries: {
      type: Boolean,
      default: true
    },
    notifyOnPayrun: {
      type: Boolean,
      default: true
    },
    exportFormat: {
      type: String,
      enum: ['CSV', 'Excel', 'PDF', 'JSON'],
      default: 'CSV'
    }
  },
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
companySchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});
=======
  name: {
    type: String,
    required: true,
    trim: true
  },
  legalName: {
    type: String,
    required: true
  },
  taxNumber: {
    type: String,
    required: true,
    unique: true
  },
  recentPayrun:{
    type: String,
  },
  uifNumber: String,
  sdlNumber: String,
  // Added country field for fraud detection
  country: {
    type: String,
    default: 'ZA',
    trim: true
  },
  address: {
    street: String,
    city: String,
    province: String,
    postalCode: String,
    country: {
      type: String,
      default: 'ZA'
    }
  },
  contact: {
    phone: String,
    email: String
  },
  bankDetails: {
    bankName: String,
    accountNumber: String,
    branchCode: String,
    accountType: String,
    currency: { type: String, default: 'ZAR' }
  },
  payrollSettings: {
    payFrequency: {
      type: String,
      enum: ['weekly', 'bi-weekly', 'monthly'],
      default: 'monthly'
    },
    payDay: {
      type: Number,
      min: 1,
      max: 31,
      default: 25
    },
    overtimeRate: {
      type: Number,
      default: 1.5
    },
    uifRate: {
      type: Number,
      default: 1.0
    },
    sdlRate: {
      type: Number,
      default: 1.0
    },
    workingHoursPerDay: {
      type: Number,
      default: 8
    },
    // Added fraud detection settings
    fraudDetection: {
      enabled: {
        type: Boolean,
        default: true
      },
      riskThreshold: {
        type: Number,
        default: 0.8,
        min: 0.1,
        max: 1.0
      },
      maxDailyAmount: {
        type: Number,
        default: 50000
      },
      allowForeignIP: {
        type: Boolean,
        default: false
      }
    }
  },
  // Risk scoring fields
  riskScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 1
  },
  riskLevel: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'low'
  },
  lastRiskAssessment: Date,
  riskHistory: [{
    timestamp: {
      type: Date,
      default: Date.now
    },
    score: Number,
    reason: String,
    transactionId: mongoose.Schema.Types.ObjectId
  }],
  // Transaction monitoring
  transactionStats: {
    totalProcessed: {
      type: Number,
      default: 0
    },
    totalAmount: {
      type: Number,
      default: 0
    },
    averageTransaction: {
      type: Number,
      default: 0
    },
    lastTransactionDate: Date,
    dailyVolume: {
      type: Number,
      default: 0
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Update risk level based on score
companySchema.methods.updateRiskLevel = function() {
  if (this.riskScore <= 0.3) {
    this.riskLevel = 'low';
  } else if (this.riskScore <= 0.6) {
    this.riskLevel = 'medium';
  } else if (this.riskScore <= 0.8) {
    this.riskLevel = 'high';
  } else {
    this.riskLevel = 'critical';
  }
  this.lastRiskAssessment = new Date();
};

// Add risk history entry
companySchema.methods.addRiskHistory = function(score, reason, transactionId) {
  this.riskHistory.push({
    score,
    reason,
    transactionId
  });
  
  // Keep only last 100 entries
  if (this.riskHistory.length > 100) {
    this.riskHistory = this.riskHistory.slice(-100);
  }
};

// Update transaction statistics
companySchema.methods.updateTransactionStats = function(amount) {
  this.transactionStats.totalProcessed += 1;
  this.transactionStats.totalAmount += amount;
  this.transactionStats.averageTransaction = 
    this.transactionStats.totalAmount / this.transactionStats.totalProcessed;
  this.transactionStats.lastTransactionDate = new Date();
};
>>>>>>> main

module.exports = mongoose.model("Company", companySchema);