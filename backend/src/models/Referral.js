const mongoose = require('mongoose');

const referralSchema = new mongoose.Schema({
    referrerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User ', required: true },
    referredId: { type: mongoose.Schema.Types.ObjectId, ref: 'User ' },
    code: { type: String, unique: true }, // e.g., 'REF123'
    bonusAmount: Number, // Wallet credit on signup
    status: { type: String, enum: ['pending', 'active', 'redeemed'], default: 'pending' }
  }, { timestamps: true });
  
  module.exports = mongoose.model('Referral', referralSchema);
  