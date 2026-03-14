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

/**
 * Calculates the aggregated totals needed for the SARS EMP201 declaration 
 * from a list of approved pay runs for a specific month.
 * 
 * @param {Array<Object>} payruns - Array of payrun objects, each containing an employees array.
 * @returns {Object} An object containing all necessary EMP201 totals.
 */
const calculateEMP201Totals = (payruns) => {
  // Define SARS constants (verify these against current tax laws if used in production)
  const UIF_MONTHLY_CAP = 17712.00;
  const UIF_RATE = 0.01;
  const SDL_RATE = 0.01;
  
  // Initialize accumulator object
  const totals = {
    uniqueEmployeeIds: new Set(),
    totalGross: 0,
    totalPAYE: 0,
    totalUIF: 0, // Employee UIF
    totalSDL: 0, // Employee SDL (uncommon)
    totalEmployerUIF: 0,
    totalEmployerSDL: 0,
    totalNet: 0,
    totalLiability: 0,
    totalEmployeesCount: 0,
  };

  // Iterate over every pay run in the period
  for (const payrun of payruns) {
    // Iterate over every employee within each pay run
    for (const emp of payrun.employees) {
      const gross = emp.totals?.gross || 0;
      const net   = emp.totals?.net   || 0;

      // Track unique employees for the month
      totals.uniqueEmployeeIds.add(emp.employee._id.toString());
      
      // Accumulate primary financial totals
      totals.totalGross += gross;
      totals.totalNet   += net;

      // Calculate the capped remuneration base for UIF
      const uifRemuneration = Math.min(gross, UIF_MONTHLY_CAP);

      // Process Employee Deductions loop
      for (const deduction of emp.deductions ?? []) {
        const amount = deduction.amount || 0;

        if (deduction.type === 'tax') totals.totalPAYE += amount;
        if (deduction.type === 'uif') totals.totalUIF  += amount;
        if (deduction.type === 'sdl') totals.totalSDL  += amount;
      }

      // Calculate and accumulate Employer Contributions
      totals.totalEmployerUIF += uifRemuneration * UIF_RATE;
      totals.totalEmployerSDL += gross * SDL_RATE;
    }
  }

  // Finalize counts and liability calculation after all iterations
  totals.totalEmployeesCount = totals.uniqueEmployeeIds.size;
  
  totals.totalLiability =
    totals.totalPAYE +
    totals.totalUIF +
    totals.totalSDL +
    totals.totalEmployerUIF +
    totals.totalEmployerSDL;

  // Remove the temporary Set from the final return object
  delete totals.uniqueEmployeeIds;

  return totals;
};

// ------------------ Helpers ------------------
const SARS_SOURCE_CODES = {
  TAX_PAYE: '4102',
  UIF: '4141',
  PENSION_FUND: '4001',
  MEDICAL_AID_CONTRIB: '4005',
  INCOME_SALARY: '3601',
  BONUS: '3605',
  ALLOWANCES: '3610', // Example: travel, housing etc.
  OTHER_TAXABLE: '3615',
};


/**
 * Determines the start and end dates (UTC) for the current South African tax year.
 * The SA tax year runs from March 1st to the last day of February.
 */
const getTaxYearDates = () => {
  const today = new Date();
  const currentYear = today.getUTCFullYear();
  
  // SA fiscal year starts March 1st (month index 2)
  // Check if "today" is before March 1st of the current calendar year.
  const startOfCurrentCalYearFiscal = new Date(Date.UTC(currentYear, 2, 1));

  let taxYearStartDate;
  let taxYearEndDate;

  if (today < startOfCurrentCalYearFiscal) {
      // If before March 1st (e.g., Jan or Feb 2025), 
      // we are in the previous fiscal year (Mar 2024 - Feb 2025)
      taxYearStartDate = new Date(Date.UTC(currentYear - 1, 2, 1));
      taxYearEndDate = new Date(Date.UTC(currentYear, 2, 0)); // 0th day of March = last day of Feb
  } else {
      // If on or after March 1st (e.g., Dec 2025), 
      // we are in the current fiscal year (Mar 2025 - Feb 2026)
      taxYearStartDate = new Date(Date.UTC(currentYear, 2, 1));
      taxYearEndDate = new Date(Date.UTC(currentYear + 1, 2, 0)); // Last day of Feb next year
  }
  
  return { startDate: taxYearStartDate, endDate: taxYearEndDate };
};

const calculateRetirementDeduction = (grossIncome, pensionTotal) => {
  const SARS_ANNUAL_CAP = 350000.00;
  const maxDeductionPercentage = grossIncome * 0.275;
  
  // The allowable deduction is the lowest of these three values
  return Math.min(pensionTotal, maxDeductionPercentage, SARS_ANNUAL_CAP);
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
    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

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
    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }
    const payruns = await Payrun.find({
      'payPeriod.startDate': { $gte: startDate, $lte: endDate },
      status: { $in: ['paid', 'on_going'] },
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
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const generateIRP5 = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { employeeId, taxYear } = req.body;

    const company = await Company.findOne({});
    if (!company) return res.status(404).json({ message: 'Company not found' });

    let employee =
      (await mongoose.model('User').findById(employeeId)) ||
      (await mongoose.model('Learner').findById(employeeId));

    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    const { startDate, endDate } = getTaxYearDates(taxYear);

    const payslips = await Payslip.find({
      employee: employeeId,
      $or: [
        { 'period.startDate': { $gte: startDate, $lte: endDate } },
        { 'period.endDate': { $gte: startDate, $lte: endDate } },
        {
          'period.startDate': { $lt: startDate },
          'period.endDate': { $gt: endDate }
        }
      ]
    }).populate('payrun');
    
    if (!payslips.length)
      return res.status(400).json({ message: 'No payslips found for this tax year' });

    // ------------------ Parse stringified arrays ------------------
    const parseStringifiedArray = (array) => {
      if (!Array.isArray(array)) return [];
      if (array.length === 0) return [];
      
      // If already objects, return as-is
      if (typeof array[0] === 'object' && array[0] !== null) {
        return array;
      }
      
      // If strings, parse them
      const result = [];
      for (const item of array) {
        if (typeof item !== 'string') {
          result.push(item);
          continue;
        }
        
        try {
          // First, fix the ObjectId syntax
          let cleaned = item;
          
          // Replace new ObjectId("...") with just the ID string
          cleaned = cleaned.replace(/new ObjectId\("([^"]+)"\)/g, '"$1"');
          cleaned = cleaned.replace(/ObjectId\("([^"]+)"\)/g, '"$1"');
          
          // Now handle the single quotes - we need to carefully convert them
          // First, remove all whitespace including newlines
          cleaned = cleaned.replace(/\s+/g, ' ');
          cleaned = cleaned.trim();
          
          // Replace single quotes with double quotes, but be careful with escaped quotes
          // We'll use a more robust approach - parse as JavaScript object
          // Remove the surrounding braces if present
          if (cleaned.startsWith('{') && cleaned.endsWith('}')) {
            cleaned = cleaned.substring(1, cleaned.length - 1);
          }
          
          // Split by commas and parse each key-value pair
          const pairs = cleaned.split(',').map(pair => pair.trim());
          const obj = {};
          
          for (const pair of pairs) {
            const [key, ...valueParts] = pair.split(':');
            if (key && valueParts.length > 0) {
              let keyName = key.trim();
              let value = valueParts.join(':').trim();
              
              // Remove quotes from key
              if (keyName.startsWith("'") && keyName.endsWith("'")) {
                keyName = keyName.substring(1, keyName.length - 1);
              } else if (keyName.startsWith('"') && keyName.endsWith('"')) {
                keyName = keyName.substring(1, keyName.length - 1);
              }
              
              // Parse value
              if (value.startsWith("'") && value.endsWith("'")) {
                value = value.substring(1, value.length - 1);
              } else if (value.startsWith('"') && value.endsWith('"')) {
                value = value.substring(1, value.length - 1);
              } else if (!isNaN(Number(value))) {
                value = Number(value);
              } else if (value === 'true' || value === 'false') {
                value = value === 'true';
              }
              
              obj[keyName] = value;
            }
          }
          
          result.push(obj);
        } catch (error) {
          console.error('Error parsing string:', item.substring(0, 100), error);
          // Try alternative parsing method
          try {
            // Simple regex replacement for single quotes
            const simpleClean = item
              .replace(/\n/g, '')
              .replace(/\s+/g, ' ')
              .replace(/'/g, '"')
              .replace(/new ObjectId\("([^"]+)"\)/g, '"$1"')
              .replace(/ObjectId\("([^"]+)"\)/g, '"$1"');
            
            const parsed = JSON.parse(simpleClean);
            result.push(parsed);
          } catch (e2) {
            console.error('Alternative parsing also failed:', e2.message);
            // Return null to be filtered out
            result.push(null);
          }
        }
      }
      
      return result.filter(item => item !== null);
    };

    // ------------------ Aggregate totals ------------------
    const annualTotals = {
      grossIncome: 0,
      taxableIncome: 0,
      totalPAYE: 0,
      totalUIF: 0,
      totalPension: 0,
      totalMedical: 0,
      totalBonus: 0,
      totalAllowances: 0,
      netIncome: 0,
      sarsCodeTotals: new Map(),
    };

    // Initialize all SARS codes with 0
    Object.values(SARS_SOURCE_CODES).forEach(code => {
      annualTotals.sarsCodeTotals.set(code, 0);
    });

    payslips.forEach((ps) => {
      const gross = ps.totals?.gross || 0;
      const net = ps.totals?.net || 0;
      annualTotals.grossIncome += gross;
      annualTotals.netIncome += net;

      // Map gross salary to 3601
      const prevSalary = annualTotals.sarsCodeTotals.get(SARS_SOURCE_CODES.INCOME_SALARY) || 0;
      annualTotals.sarsCodeTotals.set(SARS_SOURCE_CODES.INCOME_SALARY, prevSalary + gross);

      // Parse deductions if they're strings
      const deductions = parseStringifiedArray(ps.deductions || []);
      
      // Handle payslip deductions
      deductions?.forEach((d) => {
        if (!d || typeof d !== 'object') return;
        
        const amt = d.amount || 0;
        const type = d.type || '';
                
        switch (type) {
          case 'tax':
            annualTotals.totalPAYE += amt;
            annualTotals.sarsCodeTotals.set(SARS_SOURCE_CODES.TAX_PAYE, amt + (annualTotals.sarsCodeTotals.get(SARS_SOURCE_CODES.TAX_PAYE) || 0));
            break;
          case 'uif':
            annualTotals.totalUIF += amt;
            annualTotals.sarsCodeTotals.set(SARS_SOURCE_CODES.UIF, amt + (annualTotals.sarsCodeTotals.get(SARS_SOURCE_CODES.UIF) || 0));
            break;
          case 'pension':
            annualTotals.totalPension += amt;
            annualTotals.sarsCodeTotals.set(SARS_SOURCE_CODES.PENSION_FUND, amt + (annualTotals.sarsCodeTotals.get(SARS_SOURCE_CODES.PENSION_FUND) || 0));
            break;
          case 'medical':
            annualTotals.totalMedical += amt;
            annualTotals.sarsCodeTotals.set(SARS_SOURCE_CODES.MEDICAL_AID_CONTRIB, amt + (annualTotals.sarsCodeTotals.get(SARS_SOURCE_CODES.MEDICAL_AID_CONTRIB) || 0));
            break;
          case 'bonus':
            annualTotals.totalBonus += amt;
            annualTotals.sarsCodeTotals.set(SARS_SOURCE_CODES.BONUS, amt + (annualTotals.sarsCodeTotals.get(SARS_SOURCE_CODES.BONUS) || 0));
            break;
          case 'allowance':
            annualTotals.totalAllowances += amt;
            annualTotals.sarsCodeTotals.set(SARS_SOURCE_CODES.ALLOWANCES, amt + (annualTotals.sarsCodeTotals.get(SARS_SOURCE_CODES.ALLOWANCES) || 0));
            break;
          default:
            // Other taxable income if needed
            const prevOther = annualTotals.sarsCodeTotals.get(SARS_SOURCE_CODES.OTHER_TAXABLE) || 0;
            annualTotals.sarsCodeTotals.set(SARS_SOURCE_CODES.OTHER_TAXABLE, prevOther + amt);
        }
      });

      // Also check earnings for bonus and allowances
      const earnings = parseStringifiedArray(ps.earnings || []);
      
      earnings?.forEach((e) => {
        if (!e || typeof e !== 'object') return;
        
        const amt = e.amount || 0;
        const type = e.type || '';
                
        if (type === 'bonus') {
          annualTotals.totalBonus += amt;
          annualTotals.sarsCodeTotals.set(SARS_SOURCE_CODES.BONUS, amt + (annualTotals.sarsCodeTotals.get(SARS_SOURCE_CODES.BONUS) || 0));
        } else if (type === 'allowance') {
          annualTotals.totalAllowances += amt;
          annualTotals.sarsCodeTotals.set(SARS_SOURCE_CODES.ALLOWANCES, amt + (annualTotals.sarsCodeTotals.get(SARS_SOURCE_CODES.ALLOWANCES) || 0));
        }
        // Basic salary is already accounted for in gross income
      });
    });

    // ------------------ Taxable income ------------------
    // Taxable income = gross income minus allowable retirement contributions (capped at 27.5%)
    const retirementDeduction = calculateRetirementDeduction(
      annualTotals.grossIncome,
      annualTotals.totalPension
    );
    annualTotals.taxableIncome = annualTotals.grossIncome - retirementDeduction;

    // ------------------ Employee Data ------------------
    const employeeData = {
      name: `${employee.firstName || employee.learnerName || ''} ${employee.lastName || employee.surname || ''}`.trim(),
      idNumber: employee.identityNumber || employee.idNumber || '',
      taxNumber: employee.taxDetails?.taxNumber || '',
      address: employee.address || {},
    };

    // ------------------ Prepare IRP5 ------------------
    // Convert Map to plain object for storage
    const sarsBreakdown = {};
    annualTotals.sarsCodeTotals.forEach((value, key) => {
      if (value > 0) {
        sarsBreakdown[key] = value;
      }
    });

    // Remove sarsCodeTotals from annualTotals for clean storage
    const { sarsCodeTotals, ...cleanTotals } = annualTotals;

    const irp5Data = {
      employee: employeeId,
      company: company._id,
      type: 'IRP5',
      taxYear,
      data: {
        employee: employeeData,
        employer: {
          name: company.name,
          taxNumber: company.taxNumber,
          address: company.address,
        },
        taxYearPeriod: `${startDate.toISOString().slice(0, 10)} to ${endDate.toISOString().slice(0, 10)}`,
        annualTotals: cleanTotals,
        sarsBreakdown: sarsBreakdown,
        payslips: payslips.map((ps) => {
          const deductions = parseStringifiedArray(ps.deductions || []);
          const earnings = parseStringifiedArray(ps.earnings || []);
          
          return {
            period: ps.period,
            payrun: ps.payrun?._id || null,
            gross: ps.totals?.gross || 0,
            net: ps.totals?.net || 0,
            deductions: deductions,
            earnings: earnings,
            totals: ps.totals || {}
          };
        }),
      },
      generatedAt: new Date(),
      status: 'generated',
    };

    const upsertedFiling = await Filing.findOneAndUpdate(
      { employee: employeeId, taxYear, type: 'IRP5' },
      { $set: irp5Data },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    return res.json({ 
      message: 'IRP5 generated successfully', 
      irp5: upsertedFiling,
      summary: {
        taxYear,
        employeeName: employeeData.name,
        grossIncome: cleanTotals.grossIncome,
        taxableIncome: cleanTotals.taxableIncome,
        totalPAYE: cleanTotals.totalPAYE,
        totalUIF: cleanTotals.totalUIF,
        payslipCount: payslips.length
      }
    });
  } catch (err) {
    console.error('IRP5 generation error:', err);
    return res.status(500).json({ message: 'Server error', error: err.message });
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
    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    const query = { company: company._id };
    if (type) query.type = type;
    if (year) query.taxYear = { $regex: `^${year}` };
    if (status) query.status = status;

    const filings = await Filing.find(query)
      .populate('company')
      .sort({ createdAt: -1 });

    res.json({ filings });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getSingleFiling = async (req, res) => {
  try {
    const { id } = req.params;
    
    const filing = await Filing.findById(id).populate('company')
    
    if (!filing) {
      return res.status(404).json({ message: "Filing not found" });
    }

    res.json({ filing });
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
  getSingleFiling,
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