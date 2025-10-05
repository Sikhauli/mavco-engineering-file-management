const Leave = require('../models/leave.js');
const User = require('../models/user.js');
const Company = require('../models/Company.js');

const validateLeaveDates = (startDate, endDate) => {
  if (new Date(startDate) < new Date()) {
    throw new Error('Start date cannot be in the past');
  }
  if (new Date(endDate) < new Date(startDate)) {
    throw new Error('End date must be after start date');
  }
};

const checkLeaveOverlap = async (employeeId, startDate, endDate) => {
  return await Leave.exists({
    employee: employeeId,
    status: { $in: ['pending', 'approved'] },
    $or: [
      { startDate: { $lte: new Date(endDate) }, endDate: { $gte: new Date(startDate) } },
      { startDate: { $gte: new Date(startDate) }, endDate: { $lte: new Date(endDate) } }
    ]
  });
};

const calculateRemainingLeaveDays = async (employeeId) => {
  const user = await User.findById(employeeId);
  if (!user) {
    throw new Error('Employee not found');
  }

  const company = await Company.findOne();
  const companyMaxLeaveDays = company?.leaveDays

  // Get current year's approved leaves
  const currentYear = new Date().getFullYear();
  const leaves = await Leave.find({
    employee: employeeId,
    status: 'approved',
    startDate: { $gte: new Date(`${currentYear}-01-01`) }
  });

  // Calculate total used days
  const usedDays = leaves.reduce((sum, leave) => sum + leave.days, 0);
  
  // Calculate remaining days (company max minus used days)
  const remainingDays = Math.max(0, companyMaxLeaveDays - usedDays); 
    
  return remainingDays;
};

module.exports = {
  validateLeaveDates,
  checkLeaveOverlap,
  calculateRemainingLeaveDays
}