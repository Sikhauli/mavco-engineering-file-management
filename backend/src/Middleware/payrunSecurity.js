// middleware/payrunSecurity.js
const crypto = require('crypto');
const rateLimit = require('express-rate-limit');

// Rate limiting for payrun operations
const payrunRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: 'Too many payrun requests from this IP'
});

// Sensitive operation rate limit (calculations, approvals)
const sensitiveOperationLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20,
  message: 'Too many sensitive operations. Please try again later.'
});

// Validate payrun data integrity
const validatePayrunIntegrity = async (req, res, next) => {
  try {
    const Payrun = require('../models/Payrun');
    const payrun = await Payrun.findById(req.params.id);
    
    if (!payrun) return next();
    
    // Check for tampering by validating checksum
    const calculatedChecksum = calculatePayrunChecksum(payrun);
    
    if (payrun.checksum && payrun.checksum !== calculatedChecksum) {
      return res.status(400).json({
        message: 'Payrun data integrity check failed. Possible tampering detected.'
      });
    }
    
    next();
  } catch (error) {
    next(error);
  }
};

const calculatePayrunChecksum = (payrun) => {
  const data = JSON.stringify({
    employees: payrun.employees.map(e => ({
      id: e.employee.toString(),
      gross: e.totals?.gross,
      net: e.totals?.net
    })),
    totals: payrun.totals
  });
  
  return crypto.createHash('sha256').update(data).digest('hex');
};

// Audit logging middleware
const auditLog = (action) => async (req, res, next) => {
  const originalSend = res.send;
  
  res.send = function(body) {
    // Log after response is sent
    const AuditLog = require('../models/AuditLog');
    AuditLog.create({
      action: `payrun_${action}`,
      user: req.user?._id,
      company: req.user?.company,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      details: {
        params: req.params,
        body: sanitizeBody(req.body),
        responseStatus: res.statusCode
      }
    }).catch(console.error);
    
    originalSend.call(this, body);
  };
  
  next();
};

const sanitizeBody = (body) => {
  // Remove sensitive fields
  const sanitized = { ...body };
  delete sanitized.password;
  delete sanitized.bankDetails;
  delete sanitized.idNumber;
  return sanitized;
};

module.exports = {
  payrunRateLimit,
  sensitiveOperationLimit,
  validatePayrunIntegrity,
  auditLog,
  calculatePayrunChecksum
};