const mongoose = require('mongoose');

const overtimeSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    // required: true,
    index: true
  },
  workDate: {
    type: String, // YYYY-MM-DD
    required: true,
    index: true
  },
  shiftId: {
    type: mongoose.Schema.Types.ObjectId,
    // required: true
  },
  startTime: {
    type: String, 
    // required: true
  },
  endTime: {
    type: String,
    // required: true
  },
  minutes: {
    type: Number,
    required: true,
    min: 0
  },
  type: {
    type: String,
    enum: ['weekday', 'weekend', 'holiday'],
    required: true
  },
  rate: {
    type: Number,
    required: true,
    min: 1,
    max: 3
  },
  reason: String,
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'auto_calculated'],
    default: 'pending'
  },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedAt: Date,
  rejectionReason: String,
  metadata: {
    isAutoCalculated: { type: Boolean, default: false },
    isWeekend: { type: Boolean, default: false },
    isHoliday: { type: Boolean, default: false }
  }
}, {
  timestamps: true
});

// Compound index for uniqueness
overtimeSchema.index(
  { employee: 1, workDate: 1, shiftId: 1, company: 1 },
  { unique: true }
);

// Index for queries
overtimeSchema.index({ company: 1, status: 1 });
overtimeSchema.index({ employee: 1, status: 1 });

module.exports = mongoose.model('Overtime', overtimeSchema);