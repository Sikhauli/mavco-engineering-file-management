const Company = require('../models/Company');

// @desc    Get company details
// @route   GET /api/company
// @access  Private (Admin, HR)
exports.getCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.user.company);
    
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }
    
    res.json(company);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update company details
// @route   PUT /api/company
// @access  Private (Admin)
exports.updateCompany = async (req, res) => {
  const { errors, isValid } = validateCompanyInput(req.body);
  
  if (!isValid) {
    return res.status(400).json(errors);
  }
  
  try {
    const company = await Company.findByIdAndUpdate(
      req.user.company,
      { $set: req.body },
      { new: true }
    );
    
    res.json(company);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get company payday
// @route   GET /api/company/payday
// @access  Private (Admin, HR, Employee)
exports.getPayday = async (req, res) => {
  try {
    const company = await Company.findById(req.user.company, 'payDay');
    
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }
    
    res.json({ payDay: company.payDay });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
};