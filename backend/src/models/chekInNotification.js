const mongoose = require('mongoose');

const checkInNotificationSchema = new mongoose.Schema({
  senderId: { 
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User' 
  },
  type: { 
    type: String,
    default: 'pending',
    enum: ['pending', 'approval', 'rejection', 'system'],
    required: true 
  },
  message: { 
    type: String, 
    required: true 
  },
  relatedRequest: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Availability' 
  },
  read: { 
    type: Boolean, 
    default: false 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

module.exports = mongoose.model('CheckInNotification', checkInNotificationSchema);