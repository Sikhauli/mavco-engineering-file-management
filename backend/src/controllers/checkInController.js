const Availability = require('../models/Availability');
const CheckInNotification = require('../models/chekInNotification');
const User = require('../models/user');


// Approve/reject request
const processRequest = async (req, res) => {
  try {
    const { requestId, action } = req.params;
    
    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({ error: 'Invalid action' });
    }

    const request = await Availability.findById(requestId);
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    request.status = action === 'approve' ? 'approved' : 'rejected';
    request.processedBy = req.user.id;
    request.processedAt = new Date();
    await request.save();

    res.json(request);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Get pending requests
const getPendingRequests = async (req, res) => {
  try {
    const requests = await Availability.find({ status: 'pending' })
      .sort({ createdAt: 1 })
      .populate('userId');
    
    res.json(requests);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const markPresent = async (req, res) => {
  try {
    const { userId, date, day, status } = req.body;

    // Validate required fields
    if (!userId || !date || !day) {
      return res.status(400).json({ error: 'Missing required fields: userId, date, and day are required' });
    }

    // Check for existing entry with both userId and date
    const existing = await Availability.findOne({ 
      userId: userId, 
      date: date 
    });

    if (existing) {
      return res.status(400).json({ 
        error: 'Attendance already marked for this user and date',
        existingEntry: existing
      });
    }

    // Create new availability record
    const availability = new Availability({
      userId,
      date,
      day,
      status: status || 'pending' // Default to 'pending' if not provided
    });

    await availability.save();

    // Create admin notification
    const notification = new CheckInNotification({
      senderId: userId,
      message: `Employee requested check-in for ${date}`,
      relatedRequest: availability._id,
      createdAt: new Date()
    });

    await notification.save();

    // Return success response with the created record
    res.status(201).json({
      message: 'Attendance marked successfully',
      availability,
      notification
    });

  } catch (error) {
    console.error('Error in markPresent:', error);
    
    // More specific error handling
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: error.message });
    }
    
    res.status(500).json({ 
      error: 'Internal server error',
      details: error.message 
    });
  }
};

// Unmark present
const unmarkPresent = async (req, res) => {
  try {
    const { date, userId } = req.query;

    const result = await Availability.deleteOne({ userId, date });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'No check-in found for this date' });
    }

    const notify = await CheckInNotification.deleteOne({ userId, date });
    if (notify.deletedCount === 0) {
      return res.status(404).json({ error: 'No check-in found for this date' });
    }

    res.json({ message: 'Check-in removed successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Get check-ins for period
const getCheckIns = async (req, res) => {
  try {
    const { start, end, userId } = req.query;
    
    if (!start || !end || !userId) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }

    const checkIns = await Availability.find({
      userId,
      date: { 
        $gte: start,
        $lte: end 
      }
    }).sort({ date: 1 });

    res.json(checkIns);
  } catch (error) {
    console.error('Error in getCheckIns:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  processRequest,
  getPendingRequests,
  markPresent,
  unmarkPresent,
  getCheckIns
};