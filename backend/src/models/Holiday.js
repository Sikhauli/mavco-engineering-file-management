// models/Holiday.js
const mongoose = require('mongoose');

const holidaySchema = new mongoose.Schema({
  workDate: {
    type: String, // YYYY-MM-DD format
    required: true,
    index: true
  },
  name: {
    type: String,
    required: true
  },
  country: {
    type: String,
    default: 'ZA'
  },
  year: {
    type: Number,
    required: true,
    index: true
  },
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },
  type: {
    type: String,
    enum: ['public', 'observance', 'bank', 'company', 'religious', 'other'],
    default: 'public'
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    default: null,
    index: true
  },
  description: {
    type: String,
    default: ''
  },
  source: {
    type: String,
    enum: ['Nager.Date', 'Hardcoded Fallback', 'Manual'],
    default: 'Hardcoded Fallback'
  },
  // Store metadata as a single object
  metadata: {
    englishName: String,
    fixed: Boolean,
    global: Boolean,
    counties: [String],
    types: [String],
    originalDate: String
  }
}, {
  timestamps: true
});

// CORRECT INDEX: Use workDate, not date
holidaySchema.index(
  { company: 1, workDate: 1 }, 
  { unique: true, name: 'company_1_workDate_1' }
);

// Index for year-based queries
holidaySchema.index({ year: 1, company: 1 });

module.exports = mongoose.model('Holiday', holidaySchema);