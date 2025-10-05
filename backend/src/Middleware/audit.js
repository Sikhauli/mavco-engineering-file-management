// middleware/audit.js
const AuditLog = require("../models/AuditLog");


export const auditMiddleware = (action, entity) => {
  return async (req, res, next) => {
    const oldSend = res.send;
    
    res.send = function(data) {
      // Log after response is sent
      if (res.statusCode < 400) { // Only log successful actions
        AuditLog.create({
          action,
          entity,
          entityId: req.params.id,
          user: req.user._id,
          company: req.user.company,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent'),
          changes: req.body
        }).catch(console.error);
      }
      
      oldSend.call(this, data);
    };
    
    next();
  };
};