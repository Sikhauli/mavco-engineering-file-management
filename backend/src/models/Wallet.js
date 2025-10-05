const mongoose = require("mongoose");

const walletSchema = new mongoose.Schema({
    toUserModel: {
      type: String,
      enum: ['User', 'Learner'], 
      required: true
    },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'toUserModel ', required: true, unique: true },
    balance: { type: Number, default: 0, min: 0 },
    currency: { type: String, default: 'ZAR' },
    transactions: [{
      type: { type: String, enum: ['deposit', 'withdraw', 'payment', 'refund'] },
      amount: Number,
      currency: { type: String, default: 'ZAR' },
      toUser: { type: mongoose.Schema.Types.ObjectId, ref: 'toUserModel' },
      payrun: { type: mongoose.Schema.Types.ObjectId, ref: 'Payrun' },
      status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' },
      timestamp: { type: Date, default: Date.now }
    }],
    createdAt: { type: Date, default: Date.now }
  }, { timestamps: true });
  
  walletSchema.index({ 'transactions.timestamp': -1 });
  
  module.exports = mongoose.model('Wallet', walletSchema);
  