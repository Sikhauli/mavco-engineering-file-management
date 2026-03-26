
const User = require("../models/user");
const Payslip = require("../models/Payslip");


const getEmployeePayslips = async (req, res) => {
    try {
      const employee = await User.findById(req.user._id);
      if (!employee) {
        return res.status(404).json({ message: 'Employee not found' });
      }
 
      const { page = 1, limit = 12 } = req.query;
      
      const payslips = await Payslip.find({ employee: employee._id })
      .populate({
        path: 'payrun',
        select: '-employees -enterpriseTotals -__v', // Exclude employees array and large objects
        populate: {
          path: 'company',
          select: 'name registrationNumber' // Only include necessary company fields
        }
      })
        .sort({ 'period.startDate': -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);
  
      const total = await Payslip.countDocuments({ employee: employee._id });
  
      res.json({
        payslips,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        total
      });
    } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  };

module.exports = {
    getEmployeePayslips
}