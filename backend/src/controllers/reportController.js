const Payrun = require("../models/Payrun");
const Employee = require("../models/user"); 

// Payroll summary report
const getPayrollSummary = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const query = { 
      company: req.user.company,
      status: { $in: ['processed', 'paid'] }
    };
    
    if (startDate && endDate) {
      query['payPeriod.startDate'] = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    const payruns = await Payrun.find(query)
      .populate('employees.employee', 'personalDetails firstName lastName')
      .sort({ 'payPeriod.startDate': 1 });
    
    const summary = payruns.map(payrun => ({
      period: payrun.payPeriod,
      employeeCount: payrun.totals.employeeCount,
      totalGross: payrun.totals.totalGross,
      totalDeductions: payrun.totals.totalDeductions,
      totalNet: payrun.totals.totalNet
    }));
    
    res.json({ summary });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Tax summary report
const getTaxSummary = async (req, res) => {
  try {
    const { year } = req.query;
    const currentYear = year || new Date().getFullYear();
    
    const payruns = await Payrun.find({
      company: req.user.company,
      status: { $in: ['processed', 'paid'] },
      'payPeriod.startDate': {
        $gte: new Date(`${currentYear}-01-01`),
        $lte: new Date(`${currentYear}-12-31`)
      }
    });
    
    const taxSummary = {
      totalPAYE: 0,
      totalUIF: 0,
      totalSDL: 0,
      byMonth: {}
    };
    
    payruns.forEach(payrun => {
      const month = payrun.payPeriod.startDate.getMonth();
      
      if (!taxSummary.byMonth[month]) {
        taxSummary.byMonth[month] = { PAYE: 0, UIF: 0, SDL: 0 };
      }
      
      payrun.employees.forEach(emp => {
        emp.deductions.forEach(deduction => {
          const amount = deduction.amount;
          
          switch (deduction.type) {
            case 'tax':
              taxSummary.totalPAYE += amount;
              taxSummary.byMonth[month].PAYE += amount;
              break;
            case 'uif':
              taxSummary.totalUIF += amount;
              taxSummary.byMonth[month].UIF += amount;
              break;
            case 'sdl':
              taxSummary.totalSDL += amount;
              taxSummary.byMonth[month].SDL += amount;
              break;
          }
        });
      });
    });
    
    res.json({ taxSummary, year: currentYear });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getPayrollSummary,
  getTaxSummary
};
