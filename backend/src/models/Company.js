const mongoose = require("mongoose");

const companySchema = new mongoose.Schema({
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
  payeReference: {
    type: String,
    trim: true
  },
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

module.exports = mongoose.model("Company", companySchema);