const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema({
    fromUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User ' },
    toUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User ' },
    amount: Number,
    type: String, // 'p2p', 'p2b', 'invoice', etc.
    status: String,
    otpConfirmed: Boolean,
    ipAddress: String, // For audit
    actor: String, // Who initiated (user email)
    invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice' } // Optional
  }, { timestamps: true });
  
  // Immutable: Use aggregation for searches
  transactionSchema.index({ timestamp: -1, status: 1 });
  
  module.exports = mongoose.model('Transaction', transactionSchema);
  