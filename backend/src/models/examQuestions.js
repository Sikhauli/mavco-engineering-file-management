const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({

    question: {
      type: String,
      required: true
    },
    options: {
      type: [String],
      required: true,
      validate: {
        validator: function(v) {
          return v.length >= 4; // At least 4 options required
        },
        message: props => `Question must have at least 4 options!`
      }
    },
    correctAnswer: {
      type: String,
      required: true
    },
    tags: {
      type: [String],
      default: []
    },
    points: {
      type: Number,
      default: 1,
      min: [1, 'Points must be at least 1']
    },
    explanation: {
      type: String,
      default: ''
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  });

  module.exports = questionSchema;
