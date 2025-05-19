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

    // Create user notification
    const notification = new CheckInNotification({
      recipientId: request.userId,
      senderId: req.user.id,
      senderName: req.user.name,
      type: 'checkin_processed',
      message: `Your check-in request for ${request.date} has been ${action === 'approve' ? 'approved' : 'rejected'}`,
      relatedRequest: request._id
    });
    await notification.save();

    res.json({ request, notification });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Get pending requests
const getPendingRequests = async (req, res) => {
  try {
    const requests = await Availability.find({ status: 'pending' })
      .sort({ createdAt: 1 })
      .populate('userId', 'name email');
    
    res.json(requests);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Mark present
const markPresent = async (req, res) => {
  try {
    const { userId, date, day, status } = req.body;
    
    // Check for existing entry
    const existing = await Availability.findOne({ userId, date });
    if (existing) {
      return res.status(400).json({ error: 'Already marked for this date' });
    }

    const availability = new Availability({
      userId,
      date,
      day,
      status: status || 'pending'
    });

    await availability.save();

    // Create admin notification
    const notification = new CheckInNotification({
      senderId: userId,
      message: `Employee requested check-in for ${date}`,
      relatedRequest: availability._id
    });
    await notification.save();

    res.status(201).json(availability);
  } catch (error) {
    res.status(400).json({ error: error.message });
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

    res.json({ message: 'Check-in removed successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Get check-ins for period
const getCheckIns = async (req, res) => {
  try {
    const { start, end } = req.query;
    
    const checkIns = await Availability.find({
      date: { $gte: start, $lte: end }
    }).sort({ date: 1 });

    res.json(checkIns);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  processRequest,
  getPendingRequests,
  markPresent,
  unmarkPresent,
  getCheckIns
};