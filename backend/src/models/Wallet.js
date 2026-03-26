const mongoose = require("mongoose");

const walletSchema = new mongoose.Schema({
  userModel: {
    type: String,
    enum: ['User', 'Learner'],
    required: true
  },
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    required: true, 
    unique: true 
  },

  balance: { type: Number, default: 0, min: 0 },
  currency: { type: String, default: 'ZAR' },

  transactions: [{
    type: { 
      type: String, 
      enum: ['deposit', 'withdraw', 'payment', 'refund', 'salary_credit'] 
    },
    amount: Number,
    currency: { type: String, default: 'ZAR' },
    toUser: { type: mongoose.Schema.Types.ObjectId },
    payrun: { type: mongoose.Schema.Types.ObjectId, ref: 'Payrun' },
    status: { 
      type: String, 
      enum: ['pending', 'completed', 'failed'], 
      default: 'completed' 
    },
    timestamp: { type: Date, default: Date.now }
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

walletSchema.index({ 'transactions.timestamp': -1 });

module.exports = mongoose.model('Wallet', walletSchema);
