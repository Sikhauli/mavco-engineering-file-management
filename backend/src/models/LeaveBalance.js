const mongoose = require('mongoose');

const leaveBalanceSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    // required: true
  },
  annual: {
    entitlement: { type: Number, default: 15 },
    taken: { type: Number, default: 0 },
    balance: { type: Number, default: 15 }
  },
  sick: {
    entitlement: { type: Number, default: 30 },
    taken: { type: Number, default: 0 },
    balance: { type: Number, default: 30 }
  },
  family: {
    entitlement: { type: Number, default: 3 },
    taken: { type: Number, default: 0 },
    balance: { type: Number, default: 3 }
  },
  maternity: {
    entitlement: { type: Number, default: 120 },
    taken: { type: Number, default: 0 },
    balance: { type: Number, default: 120 }
  },
  paternity: {
    entitlement: { type: Number, default: 10 },
    taken: { type: Number, default: 0 },
    balance: { type: Number, default: 10 }
  },
  year: {
    type: Number,
    default: new Date().getFullYear()
  }
}, {
  timestamps: true
});

// Compound index for unique balance per employee per year
leaveBalanceSchema.index({ employee: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('LeaveBalance', leaveBalanceSchema);