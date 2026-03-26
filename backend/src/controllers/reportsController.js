const Payrun = require("../models/Payrun");

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

const getPayrollSummary = asyncHandler(async (req, res) => {
  const { startDate, endDate, department, status } = req.query;
  
  const query = { 
    company: req.user.company,
    ...(status && { status: status.split(',') })
  };
  
  if (startDate && endDate) {
    query['payPeriod.startDate'] = {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    };
  }

  // Add department filter if provided
  if (department) {
    query['employees.employee.employmentDetails.department'] = department;
  }

  const payruns = await Payrun.find(query)
    .populate('employees.employee')
    .sort({ 'payPeriod.startDate': 1 })
    .lean();

  // Calculate statistics
  const stats = {
    total: {
      gross: 0,
      deductions: 0,
      net: 0,
      employeeCount: 0,
      payrunCount: payruns.length,
      averageGross: 0,
      averageNet: 0
    },
    byDepartment: {},
    byMonth: {},
    topEarners: [],
    trends: []
  };

  // Process each payrun
  payruns.forEach((payrun, index) => {
    // Existing calculations...
    
    // Add trend data
    if (index % Math.ceil(payruns.length / 12) === 0) {
      stats.trends.push({
        date: payrun.payPeriod.startDate,
        gross: payrun.totals.totalGross,
        net: payrun.totals.totalNet,
        employeeCount: payrun.totals.employeeCount
      });
    }
  });

  // Calculate averages
  if (stats.total.employeeCount > 0) {
    stats.total.averageGross = stats.total.gross / stats.total.employeeCount;
    stats.total.averageNet = stats.total.net / stats.total.employeeCount;
  }

  // Get top 5 earners
  const employeeMap = {};
  payruns.forEach(payrun => {
    payrun.employees.forEach(empPayroll => {
      const empId = empPayroll.employee._id.toString();
      if (!employeeMap[empId]) {
        employeeMap[empId] = {
          employee: empPayroll.employee,
          totalGross: 0,
          totalNet: 0,
          payrunCount: 0
        };
      }
      employeeMap[empId].totalGross += empPayroll.totals.gross;
      employeeMap[empId].totalNet += empPayroll.totals.net;
      employeeMap[empId].payrunCount++;
    });
  });

  stats.topEarners = Object.values(employeeMap)
    .sort((a, b) => b.totalGross - a.totalGross)
    .slice(0, 5)
    .map(emp => ({
      name: `${emp.employee.personalDetails.firstName} ${emp.employee.personalDetails.lastName}`,
      department: emp.employee.employmentDetails.department,
      totalGross: emp.totalGross,
      averageGross: emp.totalGross / emp.payrunCount
    }));

  res.json({ 
    success: true,
    summary: stats,
    filters: { startDate, endDate, department },
    generatedAt: new Date()
  });
});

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