const mongoose = require('mongoose');

const ResultSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  test: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Test',
    required: true
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  status: {
    type: String,
    enum: ['draft', 'completed', 'upcoming'],
  },
  answers: {
    type: Map,
    of: String,
    required: true
  },  
  submittedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

ResultSchema.index({ student: 1, test: 1 }, { unique: true });

module.exports = mongoose.model('Result', ResultSchema);