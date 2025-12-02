'use strict'; // Moved to the top of the file

const Transaction = require('../models/Transaction');
const User = require('../models/user');
const Learner = require('../models/learner')
const Company = require('../models/Company');
const AuditLog = require('../models/AuditLog');
const geoip = require('geoip-lite');

/**
 * Generic fraud score calculation for any disbursement type
 * @param {Object} params
 * @param {number} params.totalAmount - Total amount to disburse
 * @param {string} params.companyId - Company ID
 * @param {string} params.userId - User ID initiating the action
 * @param {string} params.ipAddress - IP address
 * @param {string} params.paymentMethod - 'wallet', 'bank', 'cash', etc.
 * @returns {Promise<Object>} Fraud assessment result
 */
/**
 * Asynchronously calculates a fraud score for a given transaction.
 *
 * @param {object} params - The parameters for the fraud score calculation.
 * @param {number} params.totalAmount - The total amount of the transaction.
 * @param {string} params.companyId - The ID of the company involved.
 * @param {string} params.userId - The ID of the user performing the transaction.
 * @param {string} params.ipAddress - The IP address of the user.
 * @param {string} params.paymentMethod - The payment method used.
 * @returns {Promise<object>} An object containing the risk score, a flagging status, and a detailed breakdown.
 */

const calculateFraudScore = async ({ totalAmount, companyId, userId, ipAddress, paymentMethod }) => {

    try {
      // --- 1. Input Validation (Safety) ---
      // Ensure essential inputs are provided and are of expected types
      if (!totalAmount || totalAmount <= 0) throw new Error('Invalid total amount');
      if (!companyId) throw new Error('Invalid company ID');
      if (!userId) throw new Error('Invalid user ID');
      if (!ipAddress) throw new Error('Invalid IP address');
      if (!paymentMethod) throw new Error('Invalid payment method');
  
      // Use consistent naming and structure
      const company = await Company.findById(companyId);
      if (!company) throw new Error('Company not found');
  
      const fraudConfig = company?.payrollSettings?.fraudDetection;
      if (!fraudConfig || typeof fraudConfig.maxDailyAmount !== 'number' || typeof fraudConfig.riskThreshold !== 'number') {
        throw new Error("Fraud detection settings are missing or invalid");
      }
  
      // Use Promise.any for potentially faster user lookup (productivity/performance)
      const userRecord = await Promise.any([User.findById(userId), Learner.findById(userId)]).catch(() => null);
      if (!userRecord) throw new Error("User not found");
  
      // --- 2. Feature Engineering (Productivity/Readability) ---
      // Extract geo information safely
      const geo = geoip.lookup(ipAddress) || {};
      const geoCountry = geo.country || 'unknown';
      const companyCountry = company.country || 'unknown';
      const userCountry = userRecord.country || 'unknown';
  
      // Compute recent velocity of transactions efficiently using countDocuments
      const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const recentTxnsCount = await Transaction.countDocuments({
        companyId,
        paymentMethod,
        timestamp: { $gte: twentyFourHoursAgo }
      });
      const velocity = recentTxnsCount; // count per day
  
      // --- 3. Risk Factor Calculation ---
      // Isolate calculation logic for clarity and potential reusability
      const amountRisk = Math.min(totalAmount / fraudConfig.maxDailyAmount, 1.0);
      const velocityRisk = Math.min(velocity * 0.05, 0.5);
      const companyGeoRisk = geoCountry !== companyCountry ? 0.3 : 0;
      const userGeoRisk = geoCountry !== userCountry ? 0.2 : 0;
      // Ensure `getPaymentMethodRisk` is defined and returns a number
      const paymentMethodRisk = typeof getPaymentMethodRisk === 'function' ? getPaymentMethodRisk(paymentMethod) || 0 : 0;
  
      // --- 4. Weighted Score Calculation ---
      const rawRisk = (
        amountRisk * 0.4 +
        velocityRisk * 0.2 +
        companyGeoRisk * 0.15 +
        userGeoRisk * 0.15 +
        paymentMethodRisk * 0.1
      );
  
      const finalRisk = Math.min(rawRisk, 1.0);
      const isFlagged = finalRisk > fraudConfig.riskThreshold;
  
      // --- 5. Persistence and Logging (Safety/Reliability) ---
      // Use a transaction or robust error handling when persisting multiple related changes
      try {
        company.riskScore = (company.riskScore * 0.7) + (finalRisk * 0.3);
        // Ensure these methods exist and are robustly implemented
        company.updateRiskLevel();
        company.addRiskHistory(finalRisk, `${paymentMethod}_disbursement`, null);
        company.updateTransactionStats(totalAmount);
        await company.save();
      } catch (dbError) {
        console.error(`Failed to persist company risk data: ${dbError.message}`);
        // Depending on requirements, you might re-throw or handle gracefully
      }
      
  
      // Audit log creation should also have error handling
      await new AuditLog({
        action: "fraud_check",
        user: userId,
        company: companyId,
        ipAddress,
        details: {
          totalAmount,
          paymentMethod,
          riskScore: finalRisk,
          isFlagged,
          velocity,
          geoCountry,
          companyCountry,
          userCountry,
          breakdown: {
            amountRisk,
            velocityRisk,
            companyGeoRisk,
            userGeoRisk,
            paymentMethodRisk,
          }
        }
      }).save();
  
      // --- 6. Return Result ---
      return {
        riskScore: finalRisk,
        isFlagged,
        breakdown: {
          amountRisk,
          velocityRisk,
          companyGeoRisk,
          userGeoRisk,
          paymentMethodRisk,
          velocity,
          geoCountry,
          companyCountry,
          userCountry,
          paymentMethod
        },
        thresholds: {
          companyMaxDaily: fraudConfig.maxDailyAmount,
          riskThreshold: fraudConfig.riskThreshold
        }
      };
  
    } catch (err) {
      // Centralized, informative error handling (Safety/Productivity)
      console.error(`Error during fraud score calculation: ${err.message}`);
      throw new Error(`Fraud check failed: ${err.message}`);
    }
  };
  
/**
 * Get risk level for different payment methods
 */
const getPaymentMethodRisk = (paymentMethod) => {
  const riskLevels = {
    'wallet': 0.1,    // Lower risk - internal system
    'bank': 0.3,      // Medium risk - external but traceable
    'cash': 0.6,      // Higher risk - untraceable
    'cheque': 0.4,    // Medium risk
    'mobile_money': 0.2 // Lower risk
  };
  
  return riskLevels[paymentMethod] || 0.3; // Default medium risk
};

/**
 * Generic fraud check for any disbursement
 */
const checkDisbursementFraud = async (payrun, userId, ipAddress, paymentMethod) => {
  const fraudScore = await calculateFraudScore({
    totalAmount: payrun?.totals?.totalNet,
    companyId: payrun.company,
    userId: userId,
    ipAddress: ipAddress,
    paymentMethod: paymentMethod
  });
  
  if (fraudScore.isFlagged) {
    throw new Error(`Fraud risk detected for ${paymentMethod} disbursement. Score: ${fraudScore.riskScore.toFixed(2)}`);
  }
  
  return fraudScore;
};

module.exports = { 
  calculateFraudScore, 
  checkDisbursementFraud,
  getPaymentMethodRisk 
};
