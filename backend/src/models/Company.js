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
  uifNumber: String,
  sdlNumber: String,
  address: {
    street: String,
    city: String,
    province: String,
    postalCode: String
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

module.exports = mongoose.model("Company", companySchema);