const mongoose = require('mongoose');

const bankTransferSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  payrun: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payrun',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'ZAR',
    uppercase: true
  },
  bankDetails: {
    bankName: String,
    accountHolder: String,
    accountNumber: String,
    accountType: String,
    branchCode: String
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'cancelled'],
    default: 'pending'
  },
  reference: {
    type: String,
    unique: true
  },
  processedAt: Date,
  failedReason: String,
  metadata: Object,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Generate reference before saving
bankTransferSchema.pre('save', async function(next) {
  if (!this.reference) {
    const count = await mongoose.model('BankTransfer').countDocuments();
    this.reference = `BT${Date.now()}${count.toString().padStart(6, '0')}`;
  }
  next();
});

// Index for better query performance
bankTransferSchema.index({ employee: 1, createdAt: -1 });
bankTransferSchema.index({ company: 1, status: 1 });
bankTransferSchema.index({ payrun: 1 });

module.exports = mongoose.model('BankTransfer', bankTransferSchema);