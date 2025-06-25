const mongoose = require("mongoose");

const companySchema = new mongoose.Schema({
  // Basic Company Info
  name: { 
    type: String, 
    required: true 
  },
  createdBy: { 
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User' 
  },
  
  // Payment Settings
  paymentSettings: {
    paymentDate: {
      type: String,
      enum: ['1st', '5th', '10th', '15th', '20th', '25th', 'Last day'],
      default: '25th'
    },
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

module.exports = mongoose.model("Company", companySchema);