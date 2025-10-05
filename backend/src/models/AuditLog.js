const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  action: { type: String, required: true }, // e.g., 'payrun_processed'
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User ', required: true },
  company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
  details: Object, // e.g., { payrunId: '...' }
  ipAddress: String, // From req.ip
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AuditLog', auditLogSchema);
