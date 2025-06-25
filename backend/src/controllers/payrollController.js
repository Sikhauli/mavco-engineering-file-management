const Company = require('../models/Company');
const User = require('../models/user')
const { recalculateUserSalary } = require('../helpers/helper');
const { calculatePayrollTotals  } = require("../helpers/helper"); 

// @desc    Get payroll totals
// @route   GET /api/payroll/totals
const getPayrollTotals = async (req, res) => {
  try {
    // Calculate the payroll totals
    const payrollTotals = await calculatePayrollTotals();
    
    // Check if payrollTotals is null or empty
    if (!payrollTotals) {
      return res.status(404).json({ error: 'No payroll totals found' });
    }

    // Return success response with the payroll totals
    res.status(200).json({
      message: 'Payroll totals fetched successfully',
      payrollTotals
    });
  } catch (error) {
    console.error('Error in getting payroll totals:', error);
    
    // More specific error handling
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: error.message });
    }
    
    // Generic error handling
    res.status(500).json({ 
      error: 'Internal server error',
      details: error.message 
    });
  }
};

// GET /api/payroll/calculateTableTotals
const calculateTableTotals = async (req, res) => {
  try {
    const users = await User.find();

    const payrollData = users.map(user => {
      const { salary, paymentMethods, firstName, lastName, type } = user;

      if (type === 'SUPER-ADMIN' || !salary || typeof salary.baseSalary !== 'number') {
        return null;
      }

      const base = salary.baseSalary || 0;
      const overtime = salary.overtime || 0;
      const deductions = salary.deductions || {};
      const health = deductions.healthInsurance || 0;
      const retirement = deductions.retirementFund || 0;

      const gross = base + overtime;
      const totalDeductions = health + retirement;
      const netPay = gross - totalDeductions;

      const paymentMethod =
        (paymentMethods || []).find(pm => pm.isPrimary) || paymentMethods?.[0];
      const method = paymentMethod ? paymentMethod.methodType : 'BANK ACCOUNT';

      return {
        id: user._id.toString(),
        employee: `${firstName} ${lastName}`,
        amount: base.toFixed(2),
        overtime: overtime.toFixed(2),
        deductions: totalDeductions.toFixed(2),
        netPay: netPay.toFixed(2),
        method,
        status: salary.status || 'PENDING',
      };
    }).filter(Boolean);

    return res.status(200).json({ payrollData });

  } catch (error) {
    console.error('Error in calculateTableTotals:', error);
    return res.status(500).json({ error: 'Error calculating payroll totals' });
  }
};

// GET /api/payroll/getSettings
const getSettings = async (req, res) => {
  try {
    let settings = await Company.findOne();

    if (!settings) {
      settings = new Company(); 
      await settings.save();
    }

    res.status(200).json(settings);
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ message: 'Failed to fetch settings.' });
  }
};

// PATCH /api/payroll/settings
const updateSettings = async (req, res) => {
  try {
    // Get current company settings before update
    const oldCompanySettings = await Company.findOne({});


    if (!oldCompanySettings) {
      return res.status(404).json({ message: 'Company not found' });
    }

    // Single update operation
    const updatedCompany = await Company.findOneAndUpdate(
      {},
      req.body ,
      { new: true, runValidators: true }
    );

    // Check if any tax/deduction settings were changed
    const relevantSettings = [
      'taxSettings.uifEnabled', 'taxSettings.uifRate',
      'taxSettings.sdlEnabled', 'taxSettings.sdlRate',
      'deductionsSettings.retirementEnabled', 'deductionsSettings.retirementContribution',
      'deductionsSettings.medicalAidEnabled', 'deductionsSettings.medicalAidContribution'
    ];

    const requiresRecalculation = relevantSettings.some(setting => {
      const keys = setting.split('.');
      let oldValue = oldCompanySettings;
      let newValue = updatedCompany;
      
      for (const key of keys) {
        oldValue = oldValue?.[key];
        newValue = newValue?.[key];
        // If either becomes undefined during traversal, they're not equal
        if (oldValue === undefined || newValue === undefined) return true;
      }
      
      return JSON.stringify(oldValue) !== JSON.stringify(newValue);
    });

    let users = [];
    if (requiresRecalculation) {
      // Find all users with salary data
      users = await User.find({ 
        'salary.baseSalary': { $exists: true }
      });
      
      // Recalculate salaries in batches to avoid memory issues
      const batchSize = 100;
      for (let i = 0; i < users.length; i += batchSize) {
        const batch = users.slice(i, i + batchSize);
        
        await Promise.all(batch.map(async user => {
          try {
            const updatedUser = await recalculateUserSalary(user, updatedCompany);
            await updatedUser.save();
          } catch (error) {
            console.error(`Error recalculating salary for user ${user._id}:`, error);
            // Continue with other users even if one fails
          }
        }));
      }
    }

    res.json({
      ...updatedCompany.toObject(),
      usersRecalculated: requiresRecalculation,
      recalculatedCount: requiresRecalculation ? users.length : 0
    });
  } catch (error) {
    console.error('Error updating company:', error);
    res.status(500).json({ 
      message: 'Failed to update company settings',
      error: error.message 
    });
  }
};

module.exports = {
  getPayrollTotals,
  calculateTableTotals,
  getSettings,
  updateSettings
};
