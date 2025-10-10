// controllers/filingController.js
const Company = require("../models/Company");
const Payrun = require("../models/Payrun");
const Payslip = require("../models/Payslip");
const Employee = require("../models/user"); 

const getFilingPeriods = async (req, res) => {
  try {
    const { year = new Date().getFullYear() } = req.query;
    
    const periods = [
      { month: 'January', dueDate: `${year}-02-07`, status: 'pending' },
      { month: 'February', dueDate: `${year}-03-07`, status: 'pending' },
      { month: 'March', dueDate: `${year}-04-07`, status: 'pending' },
      { month: 'April', dueDate: `${year}-05-07`, status: 'pending' },
      { month: 'May', dueDate: `${year}-06-07`, status: 'pending' },
      { month: 'June', dueDate: `${year}-07-07`, status: 'pending' },
      { month: 'July', dueDate: `${year}-08-07`, status: 'pending' },
      { month: 'August', dueDate: `${year}-09-07`, status: 'pending' },
      { month: 'September', dueDate: `${year}-10-07`, status: 'pending' },
      { month: 'October', dueDate: `${year}-11-07`, status: 'pending' },
      { month: 'November', dueDate: `${year}-12-07`, status: 'pending' },
      { month: 'December', dueDate: `${year+1}-01-07`, status: 'pending' },
    ];

    // Check which periods have been filed
    const filedPeriods = await Payrun.find({
      company: req.user.company,
      'payPeriod.startDate': {
        $gte: new Date(`${year}-01-01`),
        $lte: new Date(`${year}-12-31`)
      },
      status: 'processed'
    });

    periods.forEach(period => {
      const monthIndex = periods.findIndex(p => p.month === period.month);
      const hasPayrun = filedPeriods.some(payrun => 
        payrun.payPeriod.startDate.getMonth() === monthIndex
      );
      period.status = hasPayrun ? 'filed' : 'pending';
      period.filedAt = hasPayrun ? new Date() : null;
    });

    res.json({ periods, year });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const generateEMP201 = async (req, res) => {
  try {
    const { period } = req.body; // e.g., "2024-01"
    
    const [year, month] = period.split('-');
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);
    
    const payruns = await Payrun.find({
      company: req.user.company,
      'payPeriod.startDate': { $gte: startDate, $lte: endDate },
      status: 'processed'
    }).populate('employees.employee');

    if (payruns.length === 0) {
      return res.status(400).json({ message: 'No payruns found for this period' });
    }

    // Calculate EMP201 totals
    const totals = {
      totalEmployees: 0,
      totalGross: 0,
      totalPAYE: 0,
      totalUIF: 0,
      totalSDL: 0,
      totalEmployerUIF: 0,
      totalEmployerSDL: 0
    };

    payruns.forEach(payrun => {
      payrun.employees.forEach(emp => {
        totals.totalEmployees++;
        totals.totalGross += emp.totals.gross;
        
        emp.deductions.forEach(deduction => {
          switch (deduction.type) {
            case 'tax':
              totals.totalPAYE += deduction.amount;
              break;
            case 'uif':
              totals.totalUIF += deduction.amount;
              break;
            case 'sdl':
              totals.totalSDL += deduction.amount;
              break;
          }
        });
        
        // Employer contributions (1% each for UIF and SDL)
        totals.totalEmployerUIF += emp.totals.gross * 0.01;
        totals.totalEmployerSDL += emp.totals.gross * 0.01;
      });
    });

    const emp201 = {
      period,
      company: req.user.company,
      totals,
      generatedAt: new Date(),
      dueDate: new Date(year, month, 7), // 7th of following month
      status: 'generated'
    };

    res.json({ 
      message: 'EMP201 generated successfully', 
      emp201,
      downloadUrl: `/api/filing/emp201/download?period=${period}`
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const generateIRP5 = async (req, res) => {
  try {
    const { employeeId, taxYear } = req.body;
    
    const employee = await Employee.findById(employeeId)
      .populate('company');
    
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Get all payslips for the tax year
    const payslips = await Payslip.find({
      employee: employeeId,
      'period.startDate': {
        $gte: new Date(`${taxYear}-03-01`), // Tax year starts March 1
        $lte: new Date(`${parseInt(taxYear)+1}-02-28`) // Ends February 28/29
      }
    }).populate('payrun');

    if (payslips.length === 0) {
      return res.status(400).json({ message: 'No payslips found for this tax year' });
    }

    // Calculate annual totals
    const annualTotals = {
      grossIncome: 0,
      taxableIncome: 0,
      totalPAYE: 0,
      totalUIF: 0,
      totalPension: 0,
      totalMedical: 0
    };

    payslips.forEach(payslip => {
      annualTotals.grossIncome += payslip.totals.gross;
      annualTotals.taxableIncome += payslip.totals.gross;
      annualTotals.totalPAYE += payslip.deductions
        .filter(d => d.type === 'tax')
        .reduce((sum, d) => sum + d.amount, 0);
      annualTotals.totalUIF += payslip.deductions
        .filter(d => d.type === 'uif')
        .reduce((sum, d) => sum + d.amount, 0);
    });

    const irp5 = {
      employee: {
        name: `${employee.personalDetails.firstName} ${employee.personalDetails.lastName}`,
        idNumber: employee.personalDetails.idNumber,
        taxNumber: employee.taxDetails.taxNumber
      },
      employer: {
        name: employee.company.name,
        taxNumber: employee.company.taxNumber
      },
      taxYear: `${taxYear}-03-01 to ${parseInt(taxYear)+1}-02-28`,
      annualTotals,
      generatedAt: new Date()
    };

    res.json({ 
      message: 'IRP5 generated successfully', 
      irp5,
      downloadUrl: `/api/filing/irp5/download?employeeId=${employeeId}&taxYear=${taxYear}`
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getFilingPeriods,
  generateEMP201,
  generateIRP5
};

// Download endpoints (basic CSV for now)
module.exports.downloadEMP201 = async (req, res) => {
  try {
    const { period } = req.query; // YYYY-MM
    if (!period) return res.status(400).send('Missing period');

    const [year, month] = period.split('-');
    const startDate = new Date(year, Number(month) - 1, 1);
    const endDate = new Date(year, Number(month), 0);

    const payruns = await Payrun.find({
      company: req.user.company,
      'payPeriod.startDate': { $gte: startDate, $lte: endDate },
      status: { $in: ['processed', 'paid'] },
    }).populate('employees.employee');

    const headers = ['Employees', 'Gross', 'PAYE', 'UIF', 'SDL', 'EmployerUIF', 'EmployerSDL'];
    let totalEmployees = 0, gross = 0, paye = 0, uif = 0, sdl = 0, erUif = 0, erSdl = 0;
    payruns.forEach(pr => {
      totalEmployees += pr.totals.employeeCount;
      gross += pr.totals.totalGross;
      pr.employees.forEach(emp => {
        emp.deductions.forEach(d => {
          if (d.type === 'tax') paye += d.amount;
          if (d.type === 'uif') uif += d.amount;
          if (d.type === 'sdl') sdl += d.amount;
        });
        // employer portions approximated (1% each)
        erUif += emp.totals.gross * 0.01;
        erSdl += emp.totals.gross * 0.01;
      });
    });

    const row = [totalEmployees, gross.toFixed(2), paye.toFixed(2), uif.toFixed(2), sdl.toFixed(2), erUif.toFixed(2), erSdl.toFixed(2)];
    const csv = headers.join(',') + '\n' + row.join(',') + '\n';
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=EMP201_${period}.csv`);
    return res.send(csv);
  } catch (error) {
    return res.status(500).send('Failed to download EMP201');
  }
};

module.exports.downloadIRP5 = async (req, res) => {
  try {
    const { employeeId, taxYear } = req.query;
    if (!employeeId || !taxYear) return res.status(400).send('Missing employeeId or taxYear');
    const payslips = await Payslip.find({
      employee: employeeId,
      'period.startDate': {
        $gte: new Date(`${taxYear}-03-01`),
        $lte: new Date(`${Number(taxYear) + 1}-02-28`),
      },
    }).populate('payrun');

    const headers = ['Payrun', 'PeriodStart', 'PeriodEnd', 'Gross', 'PAYE', 'UIF'];
    let csv = headers.join(',') + '\n';
    payslips.forEach(ps => {
      const paye = (ps.deductions || []).filter(d => d.type === 'tax').reduce((s, d) => s + d.amount, 0);
      const uif = (ps.deductions || []).filter(d => d.type === 'uif').reduce((s, d) => s + d.amount, 0);
      csv += [ps.payrun?.name || ps.payrun?.toString(),
              new Date(ps.period.startDate).toISOString().slice(0,10),
              new Date(ps.period.endDate).toISOString().slice(0,10),
              ps.totals.gross.toFixed(2),
              paye.toFixed(2),
              uif.toFixed(2)].join(',') + '\n';
    });
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=IRP5_${employeeId}_${taxYear}.csv`);
    return res.send(csv);
  } catch (error) {
    return res.status(500).send('Failed to download IRP5');
  }
};