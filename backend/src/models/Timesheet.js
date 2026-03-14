const mongoose = require('mongoose');

const timesheetDaySchema = new mongoose.Schema({
  workDate: { type: String, required: true },
  dayOfWeek: String,
  checkIn: Date,
  checkOut: Date,
  breakMinutes: Number,
  regularMinutes: Number,
  overtimeMinutes: Number,
  totalMinutes: Number,
  status: String,
  isWeekend: Boolean,
  isHoliday: Boolean,
  shiftId: mongoose.Schema.Types.ObjectId
});

const timesheetSchema = new mongoose.Schema({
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
  weekStartDate: {
    type: String, // YYYY-MM-DD
    required: true
  },
  weekEndDate: {
    type: String, // YYYY-MM-DD
    required: true
  },
  days: [timesheetDaySchema],
  summary: {
    totalRegularMinutes: { type: Number, default: 0 },
    totalOvertimeMinutes: { type: Number, default: 0 },
    totalMinutes: { type: Number, default: 0 },
    totalBreakMinutes: { type: Number, default: 0 },
    daysPresent: { type: Number, default: 0 },
    daysAbsent: { type: Number, default: 0 },
    daysLate: { type: Number, default: 0 },
    daysEarly: { type: Number, default: 0 },
    weekendDays: { type: Number, default: 0 },
    holidayDays: { type: Number, default: 0 }
  },
  status: {
    type: String,
    enum: ['draft', 'submitted', 'approved', 'rejected'],
    default: 'draft'
  },
  submittedAt: Date,
  approvedAt: Date,
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rejectionReason: String,
  metadata: {
    snapshotAt: { type: Date, default: Date.now },
    isLatest: { type: Boolean, default: true }
  }
}, {
  timestamps: true
});

// Compound index
timesheetSchema.index(
  { employee: 1, weekStartDate: 1, company: 1 },
  { unique: true }
);

module.exports = mongoose.model('Timesheet', timesheetSchema);