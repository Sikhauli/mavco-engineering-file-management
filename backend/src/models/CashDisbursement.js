const mongoose = require('mongoose');

const cashDisbursementSchema = new mongoose.Schema({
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
  status: {
    type: String,
    enum: ['pending', 'approved', 'disbursed', 'cancelled'],
    default: 'pending'
  },
  disbursedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  disbursedAt: Date,
  recipientSignature: String, // Base64 encoded signature
  witness: {
    name: String,
    signature: String // Base64 encoded signature
  },
  reference: {
    type: String,
    unique: true
  },
  notes: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Generate reference before saving
cashDisbursementSchema.pre('save', async function(next) {
  if (!this.reference) {
    const count = await mongoose.model('CashDisbursement').countDocuments();
    this.reference = `CD${Date.now()}${count.toString().padStart(6, '0')}`;
  }
  next();
});

// Index for better query performance
cashDisbursementSchema.index({ employee: 1, createdAt: -1 });
cashDisbursementSchema.index({ company: 1, status: 1 });
cashDisbursementSchema.index({ payrun: 1 });

module.exports = mongoose.model('CashDisbursement', cashDisbursementSchema);