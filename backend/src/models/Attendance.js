const mongoose = require('mongoose');

const shiftSchema = new mongoose.Schema({
  checkIn: {
    timestamp: { type: Date, required: true },
    deviceInfo: { type: mongoose.Schema.Types.Mixed },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: [Number],
      accuracy: Number
    },
    ipAddress: String
  },
  checkOut: {
    timestamp: Date,
    deviceInfo: { type: mongoose.Schema.Types.Mixed },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: [Number],
      accuracy: Number
    },
    ipAddress: String
  },
  breaks: [{
    start: { timestamp: Date },
    end: { timestamp: Date },
    duration: Number // minutes
  }],
  status: {
    type: String,
    enum: ['open', 'on_break', 'completed'],
    default: 'open'
  },
  regularMinutes: { type: Number, default: 0 },
  overtimeMinutes: { type: Number, default: 0 },
  totalMinutes: { type: Number, default: 0 },
  breakMinutes: { type: Number, default: 0 },
  isWeekend: { type: Boolean, default: false },
  isHoliday: { type: Boolean, default: false },
  lateThreshold: Number,
  earlyDepartureThreshold: Number
});

const attendanceSchema = new mongoose.Schema({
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
  shifts: [shiftSchema],
  summary: {
    totalRegularMinutes: { type: Number, default: 0 },
    totalOvertimeMinutes: { type: Number, default: 0 },
    totalMinutes: { type: Number, default: 0 },
    totalBreakMinutes: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['present', 'absent', 'late', 'early', 'holiday', 'weekend'],
      default: 'absent'
    }
  },
  metadata: {
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isManualEntry: { type: Boolean, default: false },
    manualEntryReason: String,
    manualEntryApproved: { type: Boolean, default: false },
    manualEntryApprovedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    manualEntryApprovedAt: Date
  }
}, {
  timestamps: true
});

// Compound index for uniqueness and company isolation
attendanceSchema.index(
  { employee: 1, workDate: 1,},
  { unique: true }
);

// Index for queries
attendanceSchema.index({ workDate: -1 });
attendanceSchema.index({ 'shifts.status': 1 });

// Pre-save middleware for summary calculation
attendanceSchema.pre('save', function(next) {
  this.summary.totalRegularMinutes = this.shifts.reduce((sum, shift) => sum + (shift.regularMinutes || 0), 0);
  this.summary.totalOvertimeMinutes = this.shifts.reduce((sum, shift) => sum + (shift.overtimeMinutes || 0), 0);
  this.summary.totalMinutes = this.shifts.reduce((sum, shift) => sum + (shift.totalMinutes || 0), 0);
  this.summary.totalBreakMinutes = this.shifts.reduce((sum, shift) => sum + (shift.breakMinutes || 0), 0);
  
  // Determine overall status
  if (this.shifts.some(s => s.status === 'open' || s.status === 'on_break')) {
    this.summary.status = 'present';
  } else if (this.shifts.some(s => s.lateThreshold && s.checkIn?.timestamp > s.lateThreshold)) {
    this.summary.status = 'late';
  } else if (this.shifts.some(s => s.earlyDepartureThreshold && s.checkOut?.timestamp < s.earlyDepartureThreshold)) {
    this.summary.status = 'early';
  } else if (this.shifts.length > 0) {
    this.summary.status = 'present';
  }
  
  next();
});

module.exports = mongoose.model('Attendance', attendanceSchema);