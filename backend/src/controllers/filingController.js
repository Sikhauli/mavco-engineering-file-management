const mongoose = require('mongoose');
const Company = require("../models/Company");
const Payrun = require("../models/Payrun");
const Payslip = require("../models/Payslip");
const Filing = require("../models/Filing");
const { body, validationResult } = require('express-validator');

// Validation Rules
const validateEMP201 = [
  body('period').isISO8601().withMessage('Valid period required (YYYY-MM)'),
  body('submissionData').optional().isObject()
];

const validateIRP5 = [
  body('employeeId').isMongoId().withMessage('Valid employee ID required'),
  body('taxYear').isInt({ min: 2020, max: 2030 }).withMessage('Valid tax year required')
];

const validateSubmitEMP201 = [
  body('period').isISO8601().withMessage('Valid period required (YYYY-MM)'),
  body('submissionData').isObject().withMessage('Submission data required')
];

// Utility Functions
const calculateEMP201Totals = (payruns) => {
  const totals = {
    totalEmployees: new Set(),
    totalGross: 0,
    totalPAYE: 0,
    totalUIF: 0,
    totalSDL: 0,
    totalEmployerUIF: 0,
    totalEmployerSDL: 0,
    totalNet: 0,
    totalLiability: 0
  };

  payruns.forEach(payrun => {
    payrun.employees.forEach(emp => {
      totals.totalEmployees.add(emp.employee._id.toString());
      totals.totalGross += emp.totals.gross || 0;
      totals.totalNet += emp.totals.net || 0;
      
      emp.deductions?.forEach(deduction => {
        switch (deduction.type) {
          case 'tax':
            totals.totalPAYE += deduction.amount || 0;
            break;
          case 'uif':
            totals.totalUIF += deduction.amount || 0;
            break;
          case 'sdl':
            totals.totalSDL += deduction.amount || 0;
            break;
        }
      });
      
      // Employer contributions (1% each for UIF and SDL)
      const employerUIF = emp.totals.gross * 0.01;
      const employerSDL = emp.totals.gross * 0.01;
      totals.totalEmployerUIF += employerUIF;
      totals.totalEmployerSDL += employerSDL;
    });
  });

  totals.totalEmployees = totals.totalEmployees.size;
  totals.totalLiability = totals.totalPAYE + totals.totalUIF + totals.totalSDL + 
                          totals.totalEmployerUIF + totals.totalEmployerSDL;
  
  return totals;
};

const getTaxYearDates = (taxYear) => {
  const startDate = new Date(`${taxYear}-03-01`);
  const endDate = new Date(`${parseInt(taxYear) + 1}-02-28`);
  return { startDate, endDate };
};

const updateFilingStatus = async (filingId, status, additionalData = {}) => {
  const updateData = { 
    status, 
    ...additionalData,
    updatedAt: new Date() 
  };
  
  return await Filing.findByIdAndUpdate(filingId, updateData, { new: true });
};

// ===== MAIN CONTROLLER FUNCTIONS =====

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

    const company = await Company.findOne({})

    // Check existing filings
    const existingFilings = await Filing.find({
      company: company._id,
      period: { $regex: `^${year}` }
    });

    periods.forEach(period => {
      const monthNum = periods.findIndex(p => p.month === period.month) + 1;
      const periodCode = `${year}-${String(monthNum).padStart(2, '0')}`;
      
      const existingFiling = existingFilings.find(f => f.period === periodCode);
      if (existingFiling) {
        period.status = existingFiling.status;
        period.filedAt = existingFiling.submittedAt;
        period.filingId = existingFiling._id;
        period.generatedAt = existingFiling.generatedAt;
      }
    });

    res.json({ periods, year });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const generateEMP201 = async (req, res) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { period } = req.body;
    
    const [year, month] = period.split('-');
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);
    
    const company = await Company.findOne({})

    const payruns = await Payrun.find({
      'payPeriod.startDate': { $gte: startDate, $lte: endDate },
      status: 'paid',
      company: company._id,
    }).populate('employees.employee');

    if (payruns.length === 0) {
      return res.status(400).json({ message: 'No approved payruns found for this period' });
    }

    // Calculate EMP201 totals using enhanced function
    const totals = calculateEMP201Totals(payruns);

    // Create or update filing record
    const filingData = {
      period,
      company: company._id,
      type: 'EMP201',
      totals,
      dueDate: new Date(year, month, 7),
      status: 'generated',
      generatedAt: new Date()
    };

    let filing = await Filing.findOne({ 
      company: company._id, 
      period, 
      type: 'EMP201' 
    });

    if (filing) {
      filing = await Filing.findByIdAndUpdate(
        filing._id, 
        filingData, 
        { new: true }
      );
    } else {
      filing = new Filing(filingData);
      await filing.save();
    }

    res.json({ 
      message: 'EMP201 generated successfully', 
      filing,
      downloadUrl: `/api/filing/emp201/download?period=${period}`
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const generateIRP5 = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { employeeId, taxYear } = req.body;
    
    const company = await Company.findOne({});
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    let employee = await mongoose.model('User').findById(employeeId);
    let employeeType = 'USER';
    
    if (!employee) {
      employee = await mongoose.model('Learner').findById(employeeId);
      employeeType = 'LEARNER';
    }

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const { startDate, endDate } = getTaxYearDates(taxYear);

    const payslips = await Payslip.find({
      employee: employeeId,
      'period.startDate': {
        $gte: startDate,
        $lte: endDate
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
      totalMedical: 0,
      totalDeductions: 0,
      netIncome: 0
    };

    payslips.forEach(payslip => {
      annualTotals.grossIncome += payslip.totals.gross || 0;
      annualTotals.taxableIncome += payslip.totals.gross || 0;
      annualTotals.netIncome += payslip.totals.net || 0;
      
      payslip.deductions?.forEach(deduction => {
        switch (deduction.type) {
          case 'tax':
            annualTotals.totalPAYE += deduction.amount || 0;
            break;
          case 'uif':
            annualTotals.totalUIF += deduction.amount || 0;
            break;
          case 'pension':
            annualTotals.totalPension += deduction.amount || 0;
            break;
          case 'medical':
            annualTotals.totalMedical += deduction.amount || 0;
            break;
        }
      });
    });

    annualTotals.totalDeductions = annualTotals.totalPAYE + annualTotals.totalUIF + 
                                  annualTotals.totalPension + annualTotals.totalMedical;

    let employeeData = {};
    
    if (employeeType === 'USER') {
      // User schema data extraction
      employeeData = {
        name: `${employee.firstName || ''} ${employee.lastName || ''}`.trim(),
        idNumber: employee.identityNumber || '',
        taxNumber: employee.taxDetails?.taxNumber || '',
        address: employee.address || {}
      };
    } else {
      // Learner schema data extraction
      employeeData = {
        name: `${employee.learnerName || ''} ${employee.surname || ''}`.trim(),
        idNumber: employee.idNumber || '',
        taxNumber: employee.taxDetails?.taxNumber || '',
        address: employee.address || {}
      };
    }

    const irp5Data = {
      employee: employeeId,
      company: company._id,
      type: 'IRP5',
      taxYear,
      data: {
        employee: employeeData,
        employer: {
          name: company.name || 'Unknown Company',
          taxNumber: company.taxNumber || '',
          address: company.address || {}
        },
        taxYear: `${taxYear}-03-01 to ${parseInt(taxYear)+1}-02-28`,
        annualTotals,
        payslips: payslips.map(ps => ({
          period: ps.period,
          gross: ps.totals.gross || 0,
          deductions: ps.deductions || []
        }))
      },
      generatedAt: new Date(),
      status: 'generated'
    };

    // Find existing IRP5 or create new one
    let irp5 = await Filing.findOne({
      employee: employeeId,
      taxYear,
      type: 'IRP5'
    });
        
    if (irp5) {
      irp5 = await Filing.findByIdAndUpdate(irp5._id, irp5Data, { new: true });
    } else {
      irp5 = new Filing(irp5Data);
      await irp5.save();
    }
    
    res.json({ 
      message: 'IRP5 generated successfully', 
      irp5,
      downloadUrl: `/api/filings/irp5/download?employeeId=${employeeId}&taxYear=${taxYear}`
    });
  } catch (error) {
    console.error('IRP5 generation error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const submitEMP201 = async (req, res) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { period, submissionData } = req.body;
    
    const filing = await Filing.findOne({
      company: req.user.company,
      period,
      type: 'EMP201'
    });

    if (!filing) {
      return res.status(404).json({ message: 'EMP201 not found for this period' });
    }

    if (filing.status === 'submitted') {
      return res.status(400).json({ message: 'EMP201 already submitted for this period' });
    }

    filing.status = 'submitted';
    filing.submittedAt = new Date();
    filing.submissionData = submissionData;
    
    await filing.save();

    res.json({ 
      message: 'EMP201 submitted successfully to SARS', 
      filing 
    });
  } catch (error) {
    res.status(500).json({ message: 'Submission failed', error: error.message });
  }
};

const getFilingHistory = async (req, res) => {
  try {
    const { type, year, status } = req.query;
    const company = await Company.findOne({})

    const query = { company: company._id };
    if (type) query.type = type;
    if (year) query.taxYear = { $regex: `^${year}` };
    if (status) query.status = status;

    const filings = await Filing.find(query)
      .populate('employee', 'personalDetails.firstName personalDetails.lastName personalDetails.idNumber')
      .populate('company', 'name taxNumber')
      .sort({ createdAt: -1 });

    res.json({ filings });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Download endpoints
const downloadEMP201 = async (req, res) => {
  try {
    const { period } = req.query;
    if (!period) return res.status(400).send('Missing period');

    const filing = await Filing.findOne({
      company: req.user.company,
      period,
      type: 'EMP201'
    });

    if (!filing) {
      return res.status(404).send('EMP201 not found for this period');
    }

    // Generate CSV
    const headers = ['Description', 'Amount'];
    const rows = [
      ['Total Employees', filing.totals.totalEmployees],
      ['Total Gross Pay', filing.totals.totalGross.toFixed(2)],
      ['Total PAYE', filing.totals.totalPAYE.toFixed(2)],
      ['Total UIF (Employee)', filing.totals.totalUIF.toFixed(2)],
      ['Total SDL (Employee)', filing.totals.totalSDL.toFixed(2)],
      ['Total UIF (Employer)', filing.totals.totalEmployerUIF.toFixed(2)],
      ['Total SDL (Employer)', filing.totals.totalEmployerSDL.toFixed(2)],
      ['Total Net Pay', filing.totals.totalNet.toFixed(2)],
      ['Total Liability', (filing.totals.totalPAYE + filing.totals.totalUIF + filing.totals.totalSDL + filing.totals.totalEmployerUIF + filing.totals.totalEmployerSDL).toFixed(2)]
    ];

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=EMP201_${period}.csv`);
    return res.send(csv);
  } catch (error) {
    return res.status(500).send('Failed to download EMP201');
  }
};

const downloadIRP5 = async (req, res) => {
  try {
    const { employeeId, taxYear } = req.query;
    if (!employeeId || !taxYear) return res.status(400).send('Missing employeeId or taxYear');
    
    const filing = await Filing.findOne({
      employee: employeeId,
      taxYear,
      type: 'IRP5'
    }).populate('employee', 'personalDetails.firstName personalDetails.lastName personalDetails.idNumber taxDetails.taxNumber')
      .populate('company', 'name taxNumber address');

    if (!filing) {
      return res.status(404).send('IRP5 not found');
    }

    const headers = ['Field', 'Value'];
    const rows = [
      ['Employee Name', `${filing.employee.personalDetails.firstName} ${filing.employee.personalDetails.lastName}`],
      ['ID Number', filing.employee.personalDetails.idNumber],
      ['Tax Number', filing.employee.taxDetails.taxNumber],
      ['Tax Year', filing.taxYear],
      ['Gross Income', filing.data.annualTotals.grossIncome.toFixed(2)],
      ['Taxable Income', filing.data.annualTotals.taxableIncome.toFixed(2)],
      ['Total PAYE', filing.data.annualTotals.totalPAYE.toFixed(2)],
      ['Total UIF', filing.data.annualTotals.totalUIF.toFixed(2)],
      ['Pension Contributions', filing.data.annualTotals.totalPension.toFixed(2)],
      ['Medical Contributions', filing.data.annualTotals.totalMedical.toFixed(2)],
      ['Total Deductions', filing.data.annualTotals.totalDeductions.toFixed(2)],
      ['Net Income', filing.data.annualTotals.netIncome.toFixed(2)],
      ['Employer Name', filing.company.name],
      ['Employer Tax Number', filing.company.taxNumber],
      ['Employer Address', filing.company.address]
    ];

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=IRP5_${employeeId}_${taxYear}.csv`);
    return res.send(csv);
  } catch (error) {
    return res.status(500).send('Failed to download IRP5');
  }
};

// ===== ADDITIONAL CONTROLLER FUNCTIONS FOR EXTENDED ROUTES =====

const getMyIRP5 = async (req, res) => {
  try {
    const { taxYear = new Date().getFullYear() } = req.query;
    
    const filing = await Filing.findOne({
      employee: req.user._id,
      taxYear,
      type: 'IRP5'
    }).populate('company', 'name taxNumber address');

    if (!filing) {
      return res.status(404).json({ message: 'No IRP5 found for this tax year' });
    }

    res.json({ irp5: filing });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getMyFilingHistory = async (req, res) => {
  try {
    const filings = await Filing.find({
      employee: req.user._id,
      type: 'IRP5'
    }).populate('company', 'name')
      .sort({ taxYear: -1 });

    res.json({ filings });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getFilingById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const filing = await Filing.findOne({
      _id: id,
      company: req.user.company
    })
    .populate('employee', 'personalDetails.firstName personalDetails.lastName personalDetails.idNumber')
    .populate('company', 'name taxNumber address');

    if (!filing) {
      return res.status(404).json({ message: 'Filing not found' });
    }

    res.json({ filing });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const generateBulkIRP5 = async (req, res) => {
  try {
    const { employeeIds, taxYear } = req.body;
    
    if (!employeeIds || !Array.isArray(employeeIds) || employeeIds.length === 0) {
      return res.status(400).json({ message: 'Employee IDs array required' });
    }

    const results = {
      successful: [],
      failed: []
    };

    for (const employeeId of employeeIds) {
      try {
        // Reuse the existing generateIRP5 logic
        const employee = await Employee.findById(employeeId);
        if (!employee || employee.company.toString() !== req.user.company.toString()) {
          results.failed.push({ employeeId, error: 'Employee not found or access denied' });
          continue;
        }

        const { startDate, endDate } = getTaxYearDates(taxYear);
        const payslips = await Payslip.find({
          employee: employeeId,
          'period.startDate': { $gte: startDate, $lte: endDate }
        });

        if (payslips.length === 0) {
          results.failed.push({ employeeId, error: 'No payslips found for tax year' });
          continue;
        }

        // Create IRP5 filing
        const irp5Data = {
          employee: employeeId,
          company: req.user.company,
          type: 'IRP5',
          taxYear,
          data: {
            employee: {
              name: `${employee.personalDetails.firstName} ${employee.personalDetails.lastName}`,
              idNumber: employee.personalDetails.idNumber
            },
            employer: {
              name: req.user.company.name // This should be populated from company data
            }
          },
          status: 'generated',
          generatedAt: new Date()
        };

        let irp5 = await Filing.findOne({ employee: employeeId, taxYear, type: 'IRP5' });
        
        if (irp5) {
          irp5 = await Filing.findByIdAndUpdate(irp5._id, irp5Data, { new: true });
        } else {
          irp5 = new Filing(irp5Data);
          await irp5.save();
        }

        results.successful.push({
          employeeId,
          employeeName: `${employee.personalDetails.firstName} ${employee.personalDetails.lastName}`,
          filingId: irp5._id
        });

      } catch (error) {
        results.failed.push({ employeeId, error: error.message });
      }
    }

    res.json({
      message: `Bulk IRP5 generation completed. Successful: ${results.successful.length}, Failed: ${results.failed.length}`,
      results
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getQuarterlyReports = async (req, res) => {
  try {
    const { year = new Date().getFullYear(), quarter } = req.query;
    
    const quarters = {
      '1': ['01', '02', '03'],
      '2': ['04', '05', '06'],
      '3': ['07', '08', '09'],
      '4': ['10', '11', '12']
    };

    const periods = quarters[quarter]?.map(month => `${year}-${month}`) || [];
    
    const filings = await Filing.find({
      company: req.user.company,
      period: { $in: periods },
      type: 'EMP201'
    }).sort({ period: 1 });

    const report = {
      quarter: quarter || 'all',
      year,
      totalFilings: filings.length,
      totalLiability: 0,
      totalPAYE: 0,
      totalUIF: 0,
      totalSDL: 0,
      filings: filings.map(f => ({
        period: f.period,
        status: f.status,
        liability: f.totals.totalLiability,
        paye: f.totals.totalPAYE,
        uif: f.totals.totalUIF + f.totals.totalEmployerUIF,
        sdl: f.totals.totalSDL + f.totals.totalEmployerSDL
      }))
    };

    report.totalLiability = report.filings.reduce((sum, f) => sum + f.liability, 0);
    report.totalPAYE = report.filings.reduce((sum, f) => sum + f.paye, 0);
    report.totalUIF = report.filings.reduce((sum, f) => sum + f.uif, 0);
    report.totalSDL = report.filings.reduce((sum, f) => sum + f.sdl, 0);

    res.json({ report });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const deleteFiling = async (req, res) => {
  try {
    const { id } = req.params;

    const filing = await Filing.findOne({
      _id: id,
      company: req.user.company
    });

    if (!filing) {
      return res.status(404).json({ message: 'Filing not found' });
    }

    await Filing.findByIdAndDelete(id);

    res.json({
      message: 'Filing deleted successfully',
      filingId: id
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to delete filing',
      error: error.message
    });
  }
};

// Error Handling Middleware
const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Validation Error',
      errors: Object.values(err.errors).map(e => e.message)
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid ID format' });
  }

  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ message: 'Invalid token' });
  }

  res.status(500).json({ 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'production' ? {} : err.message 
  });
};

module.exports = {
  // Main functions
  getFilingPeriods,
  generateEMP201,
  generateIRP5,
  downloadEMP201,
  downloadIRP5,
  submitEMP201,
  getFilingHistory,
  deleteFiling,
  
  // Additional functions
  getMyIRP5,
  getMyFilingHistory,
  getFilingById,
  generateBulkIRP5,
  getQuarterlyReports,
  
  // Middleware and utilities
  validateEMP201,
  validateIRP5,
  validateSubmitEMP201,
  errorHandler,
  calculateEMP201Totals,
  updateFilingStatus
};