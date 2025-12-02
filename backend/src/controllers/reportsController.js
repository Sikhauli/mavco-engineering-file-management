// controllers/reportsController.js
const Payrun = require("../models/Payrun");
const Employee = require("../models/user");
const Company = require("../models/Company");

const getPayrollSummary = async (req, res) => {
  try {
    const { startDate, endDate, department } = req.query;
    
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
      .populate('employees.employee')
      .sort({ 'payPeriod.startDate': 1 });

    // Enhanced summary with department breakdown
    const summary = {
      total: {
        gross: 0,
        deductions: 0,
        net: 0,
        employeeCount: 0,
        payrunCount: payruns.length
      },
      byDepartment: {},
      monthlyBreakdown: []
    };

    payruns.forEach(payrun => {
      // Total calculations
      summary.total.gross += payrun.totals.totalGross;
      summary.total.deductions += payrun.totals.totalDeductions;
      summary.total.net += payrun.totals.totalNet;
      summary.total.employeeCount += payrun.totals.employeeCount;

      // Department breakdown
      payrun.employees.forEach(empPayroll => {
        const dept = empPayroll.employee.employmentDetails.department || 'Unassigned';
        if (!summary.byDepartment[dept]) {
          summary.byDepartment[dept] = {
            gross: 0,
            deductions: 0,
            net: 0,
            employeeCount: 0
          };
        }
        
        summary.byDepartment[dept].gross += empPayroll.totals.gross;
        summary.byDepartment[dept].deductions += empPayroll.totals.deductions;
        summary.byDepartment[dept].net += empPayroll.totals.net;
        summary.byDepartment[dept].employeeCount++;
      });

      // Monthly breakdown
      const monthKey = payrun.payPeriod.startDate.toISOString().substring(0, 7);
      const existingMonth = summary.monthlyBreakdown.find(m => m.month === monthKey);
      
      if (existingMonth) {
        existingMonth.gross += payrun.totals.totalGross;
        existingMonth.deductions += payrun.totals.totalDeductions;
        existingMonth.net += payrun.totals.totalNet;
      } else {
        summary.monthlyBreakdown.push({
          month: monthKey,
          gross: payrun.totals.totalGross,
          deductions: payrun.totals.totalDeductions,
          net: payrun.totals.totalNet
        });
      }
    });

    res.json({ summary });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getEmployeeEarnings = async (req, res) => {
  try {
    const { employeeId, year } = req.query;
    
    const query = { 
      company: req.user.company,
      status: { $in: ['processed', 'paid'] }
    };

    if (employeeId) {
      query['employees.employee'] = employeeId;
    }

    if (year) {
      query['payPeriod.startDate'] = {
        $gte: new Date(`${year}-01-01`),
        $lte: new Date(`${year}-12-31`)
      };
    }

    const payruns = await Payrun.find(query)
      .populate('employees.employee')
      .sort({ 'payPeriod.startDate': 1 });

    const employeeEarnings = {};

    payruns.forEach(payrun => {
      payrun.employees.forEach(empPayroll => {
        const empId = empPayroll.employee._id.toString();
        const empName = `${empPayroll.employee.personalDetails.firstName} ${empPayroll.employee.personalDetails.lastName}`;
        
        if (!employeeEarnings[empId]) {
          employeeEarnings[empId] = {
            employee: empName,
            department: empPayroll.employee.employmentDetails.department,
            totalGross: 0,
            totalDeductions: 0,
            totalNet: 0,
            payrunCount: 0,
            monthlyBreakdown: {}
          };
        }

        employeeEarnings[empId].totalGross += empPayroll.totals.gross;
        employeeEarnings[empId].totalDeductions += empPayroll.totals.deductions;
        employeeEarnings[empId].totalNet += empPayroll.totals.net;
        employeeEarnings[empId].payrunCount++;

        const monthKey = payrun.payPeriod.startDate.toISOString().substring(0, 7);
        if (!employeeEarnings[empId].monthlyBreakdown[monthKey]) {
          employeeEarnings[empId].monthlyBreakdown[monthKey] = {
            gross: 0,
            deductions: 0,
            net: 0
          };
        }

        employeeEarnings[empId].monthlyBreakdown[monthKey].gross += empPayroll.totals.gross;
        employeeEarnings[empId].monthlyBreakdown[monthKey].deductions += empPayroll.totals.deductions;
        employeeEarnings[empId].monthlyBreakdown[monthKey].net += empPayroll.totals.net;
      });
    });

    res.json({ 
      employeeEarnings: Object.values(employeeEarnings),
      period: year || 'All Time'
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getTaxLiability = async (req, res) => {
  try {
    const { year = new Date().getFullYear() } = req.query;
    
    const payruns = await Payrun.find({
      company: req.user.company,
      status: { $in: ['processed', 'paid'] },
      'payPeriod.startDate': {
        $gte: new Date(`${year}-01-01`),
        $lte: new Date(`${year}-12-31`)
      }
    }).populate('employees.employee');

    const taxLiability = {
      totalPAYE: 0,
      totalUIF: 0,
      totalSDL: 0,
      totalEmployerUIF: 0,
      totalEmployerSDL: 0,
      byMonth: {},
      outstanding: 0
    };

    payruns.forEach(payrun => {
      const month = payrun.payPeriod.startDate.getMonth();
      
      if (!taxLiability.byMonth[month]) {
        taxLiability.byMonth[month] = {
          PAYE: 0,
          UIF: 0,
          SDL: 0,
          employerUIF: 0,
          employerSDL: 0
        };
      }

      payrun.employees.forEach(emp => {
        emp.deductions.forEach(deduction => {
          const amount = deduction.amount;
          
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

        // Employer contributions
        const employerUIF = emp.totals.gross * 0.01;
        const employerSDL = emp.totals.gross * 0.01;
        
        taxLiability.totalEmployerUIF += employerUIF;
        taxLiability.totalEmployerSDL += employerSDL;
        taxLiability.byMonth[month].employerUIF += employerUIF;
        taxLiability.byMonth[month].employerSDL += employerSDL;
      });
    });

    // Calculate outstanding (assuming some payments might be pending)
    taxLiability.outstanding = taxLiability.totalPAYE + taxLiability.totalUIF + taxLiability.totalSDL;

    res.json({ taxLiability, year });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getPayrollSummary,
  getEmployeeEarnings,
  getTaxLiability
};