
const AuditLog = require('../models/AuditLog')
const EnterprisePayrollCalculator = require('../services/payrollCalculator');

// Initialize calculator (singleton instance)
const calculator = new EnterprisePayrollCalculator();

/**
 * Get all feature flags
*/
const getFeatureFlags = async (req, res) => {
  try {
    res.json({
      success: true,
      featureFlags: calculator.featureFlags
    });
  } catch (error) {
    console.error('Error fetching feature flags:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch feature flags', 
      error: error.message 
    });
  }
};

/**
 * Toggle pension on/off
*/
const togglePension = async (req, res) => {
  try {
    const { enabled } = req.body;
    
    if (typeof enabled !== 'boolean') {
      return res.status(400).json({ 
        success: false, 
        message: 'enabled must be a boolean value' 
      });
    }

    calculator.setPensionEnabled(enabled);
    
    // Log the action for audit trail
    await AuditLog.create({
        action: `Pension ${enabled ? 'enabled' : 'disabled'}`,
        user: req.user._id,
        details: {
            feature: 'pension',
            enabled,
            updatedBy: req.user.email
        }
    });

    res.json({
      success: true,
      message: `Pension ${enabled ? 'enabled' : 'disabled'} successfully`,
      featureFlags: calculator.featureFlags
    });
  } catch (error) {
    console.error('Error toggling pension:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to toggle pension', 
      error: error.message 
    });
  }
};

/**
 * Update pension rates
 */
const updatePensionRates = async (req, res) => {
  try {
    const { employeeRate, employerRate, taxDeductible } = req.body;
    
    // Validate input
    const updates = {};
    
    if (employeeRate !== undefined) {
      if (typeof employeeRate !== 'number' || employeeRate < 0 || employeeRate > 20) {
        return res.status(400).json({ 
          success: false, 
          message: 'employeeRate must be a number between 0 and 20' 
        });
      }
      updates.employeeRate = employeeRate / 100; // Convert percentage to decimal
    }
    
    if (employerRate !== undefined) {
      if (typeof employerRate !== 'number' || employerRate < 0 || employerRate > 20) {
        return res.status(400).json({ 
          success: false, 
          message: 'employerRate must be a number between 0 and 20' 
        });
      }
      updates.employerRate = employerRate / 100; // Convert percentage to decimal
    }
    
    if (taxDeductible !== undefined) {
      if (typeof taxDeductible !== 'boolean') {
        return res.status(400).json({ 
          success: false, 
          message: 'taxDeductible must be a boolean value' 
        });
      }
      updates.taxDeductible = taxDeductible;
    }

    calculator.configurePensionRates(updates);
    
    // Log the action for audit trail
    await AuditLog.create({
        action: `Pension rates updated by user`,
        user: req.user._id,
        details: {
            feature: 'pension rates',
            updatedBy: req.user.email
        }
    });
    console.log(`Pension rates updated by user: ${req.user?._id}`, updates);

    res.json({
      success: true,
      message: 'Pension rates updated successfully',
      featureFlags: calculator.featureFlags
    });
  } catch (error) {
    console.error('Error updating pension rates:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update pension rates', 
      error: error.message 
    });
  }
};

/**
 * Toggle timesheets on/off
 */
const toggleTimesheets = async (req, res) => {
  try {
    const { enabled } = req.body;
    
    if (typeof enabled !== 'boolean') {
      return res.status(400).json({ 
        success: false, 
        message: 'enabled must be a boolean value' 
      });
    }

    calculator.setTimesheetEnabled(enabled);
    
    // Log the action for audit trail
    await AuditLog.create({
        action: `Timesheets ${enabled ? 'enabled' : 'disabled'}`,
        user: req.user._id,
        details: {
            feature: 'pension rates',
            enabled,
            updatedBy: req.user.email
        }
    });

    res.json({
      success: true,
      message: `Timesheets ${enabled ? 'enabled' : 'disabled'} successfully`,
      featureFlags: calculator.featureFlags
    });
  } catch (error) {
    console.error('Error toggling timesheets:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to toggle timesheets', 
      error: error.message 
    });
  }
};

/**
 * Toggle leave on/off
 */
const toggleLeave = async (req, res) => {
  try {
    const { enabled } = req.body;
    
    if (typeof enabled !== 'boolean') {
      return res.status(400).json({ 
        success: false, 
        message: 'enabled must be a boolean value' 
      });
    }

    calculator.setLeaveEnabled(enabled);
    
    // Log the action for audit trail
    await AuditLog.create({
        action: `Leave ${enabled ? 'enabled' : 'disabled'}`,
        user: req.user._id,
        details: {
            feature: 'Leave',
            enabled,
            updatedBy: req.user.email
        }
    });

    res.json({
      success: true,
      message: `Leave ${enabled ? 'enabled' : 'disabled'} successfully`,
      featureFlags: calculator.featureFlags
    });
  } catch (error) {
    console.error('Error toggling leave:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to toggle leave', 
      error: error.message 
    });
  }
};

/**
 * Toggle overtime on/off
 */
const toggleOvertime = async (req, res) => {
  try {
    const { enabled } = req.body;
    
    if (typeof enabled !== 'boolean') {
      return res.status(400).json({ 
        success: false, 
        message: 'enabled must be a boolean value' 
      });
    }

    calculator.setOvertimeEnabled(enabled);
    
    // Log the action for audit trail
    await AuditLog.create({
    action: `Overtime ${enabled ? 'enabled' : 'disabled'}`,
    user: req.user._id,
    details: {
        feature: 'Overtime',
        enabled,
        updatedBy: req.user.email
      }
    });

    res.json({
      success: true,
      message: `Overtime ${enabled ? 'enabled' : 'disabled'} successfully`,
      featureFlags: calculator.featureFlags
    });
  } catch (error) {
    console.error('Error toggling overtime:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to toggle overtime', 
      error: error.message 
    });
  }
};

/**
 * Configure leave types
 */
const configureLeaveTypes = async (req, res) => {
  try {
    const { paidTypes, unpaidTypes } = req.body;
    
    if (!Array.isArray(paidTypes) || !Array.isArray(unpaidTypes)) {
      return res.status(400).json({ 
        success: false, 
        message: 'paidTypes and unpaidTypes must be arrays' 
      });
    }

    calculator.configureLeaveTypes(paidTypes, unpaidTypes);
    
    // Log the action for audit trail
    await AuditLog.create({
        action: `Leave types configuration`,
        user: req.user._id,
        details: {
            feature: 'Leave',
            paidTypes: paidTypes,
            unpaidTypes: unpaidTypes,
            updatedBy: req.user.email
        }
    });

    res.json({
      success: true,
      message: 'Leave types configured successfully',
      featureFlags: calculator.featureFlags
    });
  } catch (error) {
    console.error('Error configuring leave types:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to configure leave types', 
      error: error.message 
    });
  }
};

/**
 * Configure overtime rates
 */
const configureOvertimeRates = async (req, res) => {
  try {
    const { overtimeRate, publicHolidayRate, weekendRate } = req.body;
    
    const updates = {};
    
    if (overtimeRate !== undefined) {
      updates.overtimeRate = overtimeRate;
    }
    if (publicHolidayRate !== undefined) {
      updates.publicHolidayRate = publicHolidayRate;
    }
    if (weekendRate !== undefined) {
      updates.weekendRate = weekendRate;
    }

    calculator.configureOvertimeRates(updates);
    
    // Log the action for audit trail
    await AuditLog.create({
        action: `Overtime rates configuration`,
        user: req.user._id,
        details: {
            feature: 'Overtime',
            overtimeRate: overtimeRate,
            publicHolidayRate: publicHolidayRate,
            weekendRate: weekendRate,
            updatedBy: req.user.email
        }
    });

    res.json({
      success: true,
      message: 'Overtime rates configured successfully',
      featureFlags: calculator.featureFlags
    });
  } catch (error) {
    console.error('Error configuring overtime rates:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to configure overtime rates', 
      error: error.message 
    });
  }
};

/**
 * Reset all feature flags to defaults
 */
const resetFeatureFlags = async (req, res) => {
  try {
    // Reset to defaults
    calculator.featureFlags = {
      timesheets: {
        enabled: true,
        requireApproval: true,
        overtimeRate: 1.5,
        publicHolidayRate: 2.0,
        weekendRate: 1.5
      },
      leave: {
        enabled: true,
        paidLeaveTypes: ['annual', 'sick', 'family', 'maternity', 'paternity'],
        unpaidLeaveTypes: ['unpaid'],
        autoDeductUnpaid: true
      },
      overtime: {
        enabled: true,
        requireApproval: true,
        calculateFromTimesheet: true
      },
      pension: {
        enabled: true,
        employeeRate: 0.075,
        employerRate: 0.10,
        taxDeductible: true,
        maxDeductibleRate: 0.275
      }
    };
    
    // Log the action for audit trail
    await AuditLog.create({
        action: `Feature flags reset to defaults`,
        user: req.user._id,
        details: {
            feature: 'All Feature',
            updatedBy: req.user.email
        }
    });

    res.json({
      success: true,
      message: 'Feature flags reset to defaults',
      featureFlags: calculator.featureFlags
    });
  } catch (error) {
    console.error('Error resetting feature flags:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to reset feature flags', 
      error: error.message 
    });
  }
};

module.exports = {
  getFeatureFlags,
  togglePension,
  updatePensionRates,
  toggleTimesheets,
  toggleLeave,
  toggleOvertime,
  configureLeaveTypes,
  configureOvertimeRates,
  resetFeatureFlags
};