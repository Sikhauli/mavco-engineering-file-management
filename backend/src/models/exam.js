const mongoose = require('mongoose');
const questionSchema = require('./examQuestions');

const examSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Exam title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  subject: {
    type: String,
    lowercase: true,
    // enum: ['Bricklaying', 'Carpentry', 'Plastering', 'Plumbing'],
    required: [true, 'Subject is required'],
    trim: true
  },
  date: {
    type: Date,
    required: [true, 'Exam date is required']
  },
  time: {
    type: String,
    required: [true, 'Exam time is required'],
    match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter a valid time in HH:MM format']
  },
  duration: {
    type: Number, // in minutes
    required: true,
    min: [1, 'Duration must be at least 1 minute'],
    max: [600, 'Duration cannot exceed 600 minutes (10 hours)']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  status: {
    type: String,
    enum: ['draft', 'completed', 'upcoming'],
    default: 'upcoming'
  },
  passingScore: {
    type: Number,
    default: 75,
    min: [0, 'Passing score cannot be negative'],
    max: [100, 'Passing score cannot exceed 100']
  },
  participants: {
    type: Number,
    default: 0
  },
  completed: {
    type: Number,
    default: 0
  },
  results: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Result'
  }],
  // Assessor & Moderator fields
  assessorName: {
    type: String,
    default: ''
  },
  assessorSurname: {
    type: String,
    default: ''
  },
  assessorID: {
    type: String,
    default: ''
  },
  moderatorName: {
    type: String,
    default: ''
  },
  moderatorSurname: {
    type: String,
    default: ''
  },
  moderatorID: {
    type: String,
    default: ''
  },
  //Questions (embedded)
  questions: {
    type: [questionSchema],
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

examSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Exam', examSchema);
