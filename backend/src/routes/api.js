const express = require("express");
const Payrun = require("../models/Payrun");
const Employee = require("../models/user");

const router = express.Router();

// Webhook for accounting software integration
router.post('/webhooks/accounting', async (req, res) => {
  try {
    const { event, data } = req.body;
    
    switch (event) {
      case 'payroll_export':
        // Export payroll data to accounting software
        const payrun = await Payrun.findById(data.payrunId)
          .populate('employees.employee')
          .populate('company');
        
        // Format data for accounting software
        const exportData = this.formatForAccounting(payrun);
        
        // Send to accounting software API
        await this.sendToAccountingSoftware(exportData);
        break;
        
      case 'employee_sync':
        // Sync employee data from HR system
        await this.syncEmployees(data.employees);
        break;
    }
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// REST API for external systems
router.get('/v1/employees', async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    
    const employees = await Employee.find({ company: req.user.company })
      .select('employeeId personalDetails employmentDetails')
      .limit(limit * 1)
      .skip((page - 1) * limit);
      
    res.json({ employees });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

