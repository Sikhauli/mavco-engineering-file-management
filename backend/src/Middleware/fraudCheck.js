const Transaction = require('../models/Transaction');
const User = require('../models/user');
const geoip = require('geoip-lite');

const fraudCheck = async (req, res, next) => {
  const { userId, amount } = req.body;
  try {
    const user = await User.findById(userId);
    const recentTxns = await Transaction.countDocuments({
      userId, timestamp: { $gte: new Date(Date.now() - 24*60*60*1000) } // Last 24h
    });
    const velocity = recentTxns / 24; // Txns per hour
    const geo = geoip.lookup(req.ip) || { country: 'unknown' };
    const riskScore = (amount / 1000) * velocity + (geo.country !== user.country ? 0.3 : 0); // Simple formula

    user.riskScore = (user.riskScore + riskScore) / 2; // Update baseline
    await user.save();

    if (riskScore > 0.8) {
      return res.status(429).json({ error: 'Transaction flagged for review' });
    }
    req.riskScore = riskScore;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { fraudCheck };