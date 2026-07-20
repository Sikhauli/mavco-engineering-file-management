const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
  ticketNumber: {
    type: String,
    required: true,
    unique: true,
  },
  reporter: {
    fullName: { type: String, required: true },
    department: { type: String, required: true },
    contactNumber: { type: String, required: true },
    email: { type: String, required: true },
    location: String,
  },
  issue: {
    description: { type: String, required: true },
    whatHappened: { type: String, required: true },
    expectedOutcome: { type: String, required: true },
    actualOutcome: { type: String, required: true },
  },
  systemInfo: {
    application: String,
    module: String,
    deviceType: String,
    operatingSystem: String,
    browser: String,
    version: String,
  },
  dateTime: Date,
  stepsToReproduce: [String],
  frequency: {
    type: String,
    enum: ['once', 'sometimes', 'everytime'],
    required: true,
  },
  businessImpact: String,
  affectedUsers: {
    type: String,
    enum: ['one', 'multiple', 'department', 'company', 'external'],
    required: true,
  },
  evidence: {
    screenshots: [String],
    recordings: [String],
    errorMessages: [String],
    logFiles: [String],
    documents: [String],
    transactionIds: [String],
  },
  priority: {
    type: String,
    enum: ['P1', 'P2', 'P3', 'P4'],
    required: true,
  },
  status: {
    type: String,
    enum: ['new', 'under-review', 'assigned', 'in-progress', 'resolved', 'pending-confirmation', 'closed'],
    default: 'new',
  },
  assignedTeam: {
    type: String,
    enum: ['infrastructure', 'software-dev', 'database', 'security', 'network', 'business-apps'],
  },
  assignedTo: String,
  escalationLevel: {
    type: Number,
    default: 1,
    min: 1,
    max: 5,
  },
  resolution: {
    type: String,
    enum: ['configuration', 'software-fix', 'database-correction', 'infrastructure-repair', 'user-guidance', 'workaround'],
  },
  resolutionDetails: String,
  rootCause: String,
  preventiveActions: String,
  timeToResolution: Number,
  comments: [{
    user: String,
    message: String,
    timestamp: {
      type: Date,
      default: Date.now,
    },
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  closedAt: Date,
});

ticketSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Ticket', ticketSchema);