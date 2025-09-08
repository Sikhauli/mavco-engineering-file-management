const Leave = require('../models/leave.js');
const User = require('../models/user.js');

class LeaveService {
  // CREATE
  async createLeave(leaveData) {
    const leave = new Leave(leaveData);
    return await leave.save();
  }

  // READ
  async getLeaveById(id) {
    return await Leave.findById(id)
      .populate('employee', 'name email department')
      .populate('reviewedBy', 'name role');
  }

  async getLeavesByEmployee(employeeId) {
    return await Leave.find({ employee: employeeId })
      .sort({ createdAt: -1 })
      .populate('reviewedBy', 'name');
  }

  async getPendingLeaves() {
    return await Leave.find({ status: 'pending' })
      .populate('employee', 'firstName lastName email department');
  }

  // UPDATE
  async updateLeaveStatus(id, status, reviewerId, comment = '') {
    return await Leave.findByIdAndUpdate(
      id,
      { 
        status,
        reviewedBy: reviewerId,
        reviewedAt: new Date(),
        ...(comment && { comment })
      },
      { new: true }
    ).populate('employee reviewedBy', 'name email');
  }

  // DELETE
  async cancelLeave(id, employeeId) {
    const leave = await Leave.findOne({ 
      _id: id, 
      employee: employeeId 
    });
    
    if (!leave) throw new Error('Leave not found or unauthorized');
    if (leave.status !== 'pending') throw new Error('Only pending leaves can be cancelled');

    leave.status = 'cancelled';
    return await leave.save();
  }
}

module.exports = new LeaveService();
