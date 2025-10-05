const Payrun = require("../models/Payrun");
const Payslip = require("../models/Payslip");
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
      .populate('employees.employee', 'personalDetails firstName lastName employmentDetails')
      .sort({ 'payPeriod.startDate': 1 });
    
    // Calculate aggregated summary
    const total = {
      gross: 0,
      deductions: 0,
      net: 0,
      employeeCount: 0
    };
    
    const monthlyBreakdown = [];
    const byDepartment = {};
    
    payruns.forEach(payrun => {
      // Monthly breakdown
      const month = new Date(payrun.payPeriod.startDate).toISOString().slice(0, 7);
      const existing = monthlyBreakdown.find(m => m.month === month);
      
      if (existing) {
        existing.gross += payrun.totals.totalGross || 0;
        existing.deductions += payrun.totals.totalDeductions || 0;
        existing.net += payrun.totals.totalNet || 0;
      } else {
        monthlyBreakdown.push({
          month,
          gross: payrun.totals.totalGross || 0,
          deductions: payrun.totals.totalDeductions || 0,
          net: payrun.totals.totalNet || 0
        });
      }
      
      // Department breakdown
      payrun.employees.forEach(emp => {
        const dept = emp.employee?.employmentDetails?.department || 'Unassigned';
        if (!byDepartment[dept]) {
          byDepartment[dept] = { gross: 0, deductions: 0, net: 0, count: 0 };
        }
        byDepartment[dept].gross += emp.totals?.gross || 0;
        byDepartment[dept].deductions += emp.totals?.deductions || 0;
        byDepartment[dept].net += emp.totals?.net || 0;
        byDepartment[dept].count += 1;
      });
      
      // Total calculations
      total.gross += payrun.totals.totalGross || 0;
      total.deductions += payrun.totals.totalDeductions || 0;
      total.net += payrun.totals.totalNet || 0;
      total.employeeCount = Math.max(total.employeeCount, payrun.totals.employeeCount || 0);
    });
    
    res.json({ 
      summary: {
        total,
        monthlyBreakdown,
        byDepartment
      }
    });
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
    
    const taxLiability = {
      totalPAYE: 0,
      totalUIF: 0,
      totalEmployerUIF: 0,
      totalSDL: 0,
      outstanding: 0,
      byMonth: {}
    };
    
    payruns.forEach(payrun => {
      const month = payrun.payPeriod.startDate.getMonth();
      
      if (!taxLiability.byMonth[month]) {
        taxLiability.byMonth[month] = { PAYE: 0, UIF: 0, employerUIF: 0, SDL: 0 };
      }
      
      payrun.employees.forEach(emp => {
        // Employee deductions
        emp.deductions?.forEach(deduction => {
          const amount = deduction.amount || 0;
          
          switch (deduction.type) {
            case 'tax':
              taxLiability.totalPAYE += amount;
              taxLiability.byMonth[month].PAYE += amount;
              break;
            case 'uif':
              taxLiability.totalUIF += amount;
              taxLiability.byMonth[month].UIF += amount;
              break;
            case 'sdl':
              taxLiability.totalSDL += amount;
              taxLiability.byMonth[month].SDL += amount;
              break;
          }
        });
        
        // Employer contributions (1% UIF)
        const grossSalary = emp.totals?.gross || 0;
        const employerUIF = grossSalary * 0.01;
        taxLiability.totalEmployerUIF += employerUIF;
        taxLiability.byMonth[month].employerUIF += employerUIF;
      });
    });
    
    // Calculate outstanding (for demo, set to 0 - you'd track payments separately)
    taxLiability.outstanding = 0;
    
    res.json({ taxLiability, year: currentYear });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getPayrollSummary,
  getTaxSummary
};
