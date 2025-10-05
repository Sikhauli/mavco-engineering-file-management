const Company = require('../models/Company');
const Employee = require('../models/user.js')
const Payrun = require('../models/Payrun.js')

const getCompanies = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const query = {};

    if (!["ADMIN", "SUPER-ADMIN"].includes(req.user.type)) {
      query._id = req.user.company;
    }    

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const companies = await Company.find(query)
      .populate('createdBy', 'profile firstName lastName')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Company.countDocuments(query);

    res.json({
      companies,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    // Check permission
    if (req.user.type !== 'super_admin' && company._id.toString() !== req.user.company.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ company });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const createCompany = async (req, res) => {
  try {
    if (req.user.type !== 'super_admin') {
      return res.status(403).json({ message: 'Only super admins can create companies' });
    }

    const company = new Company({
      ...req.body,
      createdBy: req.user._id
    });

    await company.save();
    res.status(201).json({ message: 'Company created successfully', company });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    // Check permission
    if (!["ADMIN", "SUPER-ADMIN"].includes(req.user.type) && company._id.toString() !== req.user.company.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updatedCompany = await Company.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );

    res.json({ message: 'Company updated successfully', company: updatedCompany });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getCompanyStats = async (req, res) => {
  try {
    const companyId = req.params.id;

    // Check permission
    if (!["ADMIN", "SUPER-ADMIN"].includes(req.user.type) && companyId !== req.user.company.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const employeeCount = await Employee.countDocuments({ 
      company: companyId, 
      isActive: true 
    });

    const payrunCount = await Payrun.countDocuments({ company: companyId });
    
    const recentPayrun = await Payrun.findOne({ company: companyId })
      .sort({ createdAt: -1 })
      .select('status totals payPeriod');

    res.json({
      employeeCount,
      payrunCount,
      recentPayrun
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getCompanies,
  getCompany,
  createCompany,
  updateCompany,
  getCompanyStats
};