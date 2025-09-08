const mongoose = require('mongoose');

const PayrollRunSchema = new mongoose.Schema({
  name: String,
  periodStart: Date,
  periodEnd: Date,
  paymentDate: Date,
  status: {
    type: String,
    enum: ['processing', 'completed', 'failed'],
    default: 'processing'
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  initiatedBy: {
    type: String,
    default: 'system'
  },
  s3FileKey: String,
  s3Location: String,
  s3Bucket: String,
  totals: {
    type: Map,
    of: Number
  },
  error: String
}, { timestamps: true });

module.exports = mongoose.model('PayrollRun', PayrollRunSchema);