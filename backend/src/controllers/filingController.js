// const mongoose = require('mongoose');
// const Company = require("../models/Company");
// const Payrun = require("../models/Payrun");
// const Payslip = require("../models/Payslip");
// const Filing = require("../models/Filing");
// const { body, validationResult } = require('express-validator');

// // Validation Rules
// const validateEMP201 = [
//   body('period').isISO8601().withMessage('Valid period required (YYYY-MM)'),
//   body('submissionData').optional().isObject()
// ];

// const validateIRP5 = [
//   body('employeeId').isMongoId().withMessage('Valid employee ID required'),
//   body('taxYear').isInt({ min: 2020, max: 2030 }).withMessage('Valid tax year required')
// ];

// const validateSubmitEMP201 = [
//   body('period').isISO8601().withMessage('Valid period required (YYYY-MM)'),
//   body('submissionData').isObject().withMessage('Submission data required')
// ];

// // Utility Functions

// /**
//  * Calculates the aggregated totals needed for the SARS EMP201 declaration 
//  * from a list of approved pay runs for a specific month.
//  * 
//  * @param {Array<Object>} payruns - Array of payrun objects, each containing an employees array.
//  * @returns {Object} An object containing all necessary EMP201 totals.
//  */
// const calculateEMP201Totals = (payruns) => {
//   // Define SARS constants (verify these against current tax laws if used in production)
//   const UIF_MONTHLY_CAP = 17712.00;
//   const UIF_RATE = 0.01;
//   const SDL_RATE = 0.01;
  
//   // Initialize accumulator object
//   const totals = {
//     uniqueEmployeeIds: new Set(),
//     totalGross: 0,
//     totalPAYE: 0,
//     totalUIF: 0, // Employee UIF
//     totalSDL: 0, // Employee SDL (uncommon)
//     totalEmployerUIF: 0,
//     totalEmployerSDL: 0,
//     totalNet: 0,
//     totalLiability: 0,
//     totalEmployeesCount: 0,
//   };

//   // Iterate over every pay run in the period
//   for (const payrun of payruns) {
//     // Iterate over every employee within each pay run
//     for (const emp of payrun.employees) {
//       const gross = emp.totals?.gross || 0;
//       const net   = emp.totals?.net   || 0;

//       // Track unique employees for the month
//       totals.uniqueEmployeeIds.add(emp.employee._id.toString());
      
//       // Accumulate primary financial totals
//       totals.totalGross += gross;
//       totals.totalNet   += net;

//       // Calculate the capped remuneration base for UIF
//       const uifRemuneration = Math.min(gross, UIF_MONTHLY_CAP);

//       // Process Employee Deductions loop
//       for (const deduction of emp.deductions ?? []) {
//         const amount = deduction.amount || 0;

//         if (deduction.type === 'tax') totals.totalPAYE += amount;
//         if (deduction.type === 'uif') totals.totalUIF  += amount;
//         if (deduction.type === 'sdl') totals.totalSDL  += amount;
//       }

//       // Calculate and accumulate Employer Contributions
//       totals.totalEmployerUIF += uifRemuneration * UIF_RATE;
//       totals.totalEmployerSDL += gross * SDL_RATE;
//     }
//   }

//   // Finalize counts and liability calculation after all iterations
//   totals.totalEmployeesCount = totals.uniqueEmployeeIds.size;
  
//   totals.totalLiability =
//     totals.totalPAYE +
//     totals.totalUIF +
//     totals.totalSDL +
//     totals.totalEmployerUIF +
//     totals.totalEmployerSDL;

//   // Remove the temporary Set from the final return object
//   delete totals.uniqueEmployeeIds;

//   return totals;
// };

// // ------------------ Helpers ------------------
// const SARS_SOURCE_CODES = {
//   TAX_PAYE: '4102',
//   UIF: '4141',
//   PENSION_FUND: '4001',
//   MEDICAL_AID_CONTRIB: '4005',
//   INCOME_SALARY: '3601',
//   BONUS: '3605',
//   ALLOWANCES: '3610', // Example: travel, housing etc.
//   OTHER_TAXABLE: '3615',
// };


// /**
//  * Determines the start and end dates (UTC) for the current South African tax year.
//  * The SA tax year runs from March 1st to the last day of February.
//  */
// const getTaxYearDates = () => {
//   const today = new Date();
//   const currentYear = today.getUTCFullYear();
  
//   // SA fiscal year starts March 1st (month index 2)
//   // Check if "today" is before March 1st of the current calendar year.
//   const startOfCurrentCalYearFiscal = new Date(Date.UTC(currentYear, 2, 1));

//   let taxYearStartDate;
//   let taxYearEndDate;

//   if (today < startOfCurrentCalYearFiscal) {
//       // If before March 1st (e.g., Jan or Feb 2025), 
//       // we are in the previous fiscal year (Mar 2024 - Feb 2025)
//       taxYearStartDate = new Date(Date.UTC(currentYear - 1, 2, 1));
//       taxYearEndDate = new Date(Date.UTC(currentYear, 2, 0)); // 0th day of March = last day of Feb
//   } else {
//       // If on or after March 1st (e.g., Dec 2025), 
//       // we are in the current fiscal year (Mar 2025 - Feb 2026)
//       taxYearStartDate = new Date(Date.UTC(currentYear, 2, 1));
//       taxYearEndDate = new Date(Date.UTC(currentYear + 1, 2, 0)); // Last day of Feb next year
//   }
  
//   return { startDate: taxYearStartDate, endDate: taxYearEndDate };
// };

// const calculateRetirementDeduction = (grossIncome, pensionTotal) => {
//   const SARS_ANNUAL_CAP = 350000.00;
//   const maxDeductionPercentage = grossIncome * 0.275;
  
//   // The allowable deduction is the lowest of these three values
//   return Math.min(pensionTotal, maxDeductionPercentage, SARS_ANNUAL_CAP);
// };

// const updateFilingStatus = async (filingId, status, additionalData = {}) => {
//   const updateData = { 
//     status, 
//     ...additionalData,
//     updatedAt: new Date() 
//   };
  
//   return await Filing.findByIdAndUpdate(filingId, updateData, { new: true });
// };

// // ===== MAIN CONTROLLER FUNCTIONS =====
// const getFilingPeriods = async (req, res) => {
//   try {
//     const { year = new Date().getFullYear() } = req.query;
    
//     const periods = [
//       { month: 'January', dueDate: `${year}-02-07`, status: 'pending' },
//       { month: 'February', dueDate: `${year}-03-07`, status: 'pending' },
//       { month: 'March', dueDate: `${year}-04-07`, status: 'pending' },
//       { month: 'April', dueDate: `${year}-05-07`, status: 'pending' },
//       { month: 'May', dueDate: `${year}-06-07`, status: 'pending' },
//       { month: 'June', dueDate: `${year}-07-07`, status: 'pending' },
//       { month: 'July', dueDate: `${year}-08-07`, status: 'pending' },
//       { month: 'August', dueDate: `${year}-09-07`, status: 'pending' },
//       { month: 'September', dueDate: `${year}-10-07`, status: 'pending' },
//       { month: 'October', dueDate: `${year}-11-07`, status: 'pending' },
//       { month: 'November', dueDate: `${year}-12-07`, status: 'pending' },
//       { month: 'December', dueDate: `${year+1}-01-07`, status: 'pending' },
//     ];

//     const company = await Company.findOne({})
//     if (!company) {
//       return res.status(404).json({ message: "Company not found" });
//     }

//     // Check existing filings
//     const existingFilings = await Filing.find({
//       company: company._id,
//       period: { $regex: `^${year}` }
//     });

//     periods.forEach(period => {
//       const monthNum = periods.findIndex(p => p.month === period.month) + 1;
//       const periodCode = `${year}-${String(monthNum).padStart(2, '0')}`;
      
//       const existingFiling = existingFilings.find(f => f.period === periodCode);
//       if (existingFiling) {
//         period.status = existingFiling.status;
//         period.filedAt = existingFiling.submittedAt;
//         period.filingId = existingFiling._id;
//         period.generatedAt = existingFiling.generatedAt;
//       }
//     });

//     res.json({ periods, year });
//   } catch (error) {
//     res.status(500).json({ message: 'Server error', error: error.message });
//   }
// };

// const generateEMP201 = async (req, res) => {
//   try {
//     // Validate input
//     const errors = validationResult(req);
//     if (!errors.isEmpty()) {
//       return res.status(400).json({ errors: errors.array() });
//     }

//     const { period } = req.body;
    
//     const [year, month] = period.split('-');
//     const startDate = new Date(year, month - 1, 1);
//     const endDate = new Date(year, month, 0);
    
//     const company = await Company.findOne({})
//     if (!company) {
//       return res.status(404).json({ message: "Company not found" });
//     }
//     const payruns = await Payrun.find({
//       'payPeriod.startDate': { $gte: startDate, $lte: endDate },
//       status: { $in: ['paid', 'on_going'] },
//       company: company._id,
//     }).populate('employees.employee');

//     if (payruns.length === 0) {
//       return res.status(400).json({ message: 'No approved payruns found for this period' });
//     }

//     // Calculate EMP201 totals using enhanced function
//     const totals = calculateEMP201Totals(payruns);

//     // Create or update filing record
//     const filingData = {
//       period,
//       company: company._id,
//       type: 'EMP201',
//       totals,
//       dueDate: new Date(year, month, 7),
//       status: 'generated',
//       generatedAt: new Date()
//     };

//     let filing = await Filing.findOne({ 
//       company: company._id, 
//       period, 
//       type: 'EMP201' 
//     });

//     if (filing) {
//       filing = await Filing.findByIdAndUpdate(
//         filing._id, 
//         filingData, 
//         { new: true }
//       );
//     } else {
//       filing = new Filing(filingData);
//       await filing.save();
//     }

//     res.json({ 
//       message: 'EMP201 generated successfully', 
//       filing,
//     });
//   } catch (error) {
//     res.status(500).json({ message: 'Server error', error: error.message });
//   }
// };

// const generateIRP5 = async (req, res) => {
//   try {
//     const errors = validationResult(req);
//     if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

//     const { employeeId, taxYear } = req.body;

//     const company = await Company.findOne({});
//     if (!company) return res.status(404).json({ message: 'Company not found' });

//     let employee =
//       (await mongoose.model('User').findById(employeeId)) ||
//       (await mongoose.model('Learner').findById(employeeId));

//     if (!employee) return res.status(404).json({ message: 'Employee not found' });

//     const { startDate, endDate } = getTaxYearDates(taxYear);

//     const payslips = await Payslip.find({
//       employee: employeeId,
//       $or: [
//         { 'period.startDate': { $gte: startDate, $lte: endDate } },
//         { 'period.endDate': { $gte: startDate, $lte: endDate } },
//         {
//           'period.startDate': { $lt: startDate },
//           'period.endDate': { $gt: endDate }
//         }
//       ]
//     }).populate('payrun');
    
//     if (!payslips.length)
//       return res.status(400).json({ message: 'No payslips found for this tax year' });

//     // ------------------ Parse stringified arrays ------------------
//     const parseStringifiedArray = (array) => {
//       if (!Array.isArray(array)) return [];
//       if (array.length === 0) return [];
      
//       // If already objects, return as-is
//       if (typeof array[0] === 'object' && array[0] !== null) {
//         return array;
//       }
      
//       // If strings, parse them
//       const result = [];
//       for (const item of array) {
//         if (typeof item !== 'string') {
//           result.push(item);
//           continue;
//         }
        
//         try {
//           // First, fix the ObjectId syntax
//           let cleaned = item;
          
//           // Replace new ObjectId("...") with just the ID string
//           cleaned = cleaned.replace(/new ObjectId\("([^"]+)"\)/g, '"$1"');
//           cleaned = cleaned.replace(/ObjectId\("([^"]+)"\)/g, '"$1"');
          
//           // Now handle the single quotes - we need to carefully convert them
//           // First, remove all whitespace including newlines
//           cleaned = cleaned.replace(/\s+/g, ' ');
//           cleaned = cleaned.trim();
          
//           // Replace single quotes with double quotes, but be careful with escaped quotes
//           // We'll use a more robust approach - parse as JavaScript object
//           // Remove the surrounding braces if present
//           if (cleaned.startsWith('{') && cleaned.endsWith('}')) {
//             cleaned = cleaned.substring(1, cleaned.length - 1);
//           }
          
//           // Split by commas and parse each key-value pair
//           const pairs = cleaned.split(',').map(pair => pair.trim());
//           const obj = {};
          
//           for (const pair of pairs) {
//             const [key, ...valueParts] = pair.split(':');
//             if (key && valueParts.length > 0) {
//               let keyName = key.trim();
//               let value = valueParts.join(':').trim();
              
//               // Remove quotes from key
//               if (keyName.startsWith("'") && keyName.endsWith("'")) {
//                 keyName = keyName.substring(1, keyName.length - 1);
//               } else if (keyName.startsWith('"') && keyName.endsWith('"')) {
//                 keyName = keyName.substring(1, keyName.length - 1);
//               }
              
//               // Parse value
//               if (value.startsWith("'") && value.endsWith("'")) {
//                 value = value.substring(1, value.length - 1);
//               } else if (value.startsWith('"') && value.endsWith('"')) {
//                 value = value.substring(1, value.length - 1);
//               } else if (!isNaN(Number(value))) {
//                 value = Number(value);
//               } else if (value === 'true' || value === 'false') {
//                 value = value === 'true';
//               }
              
//               obj[keyName] = value;
//             }
//           }
          
//           result.push(obj);
//         } catch (error) {
//           console.error('Error parsing string:', item.substring(0, 100), error);
//           // Try alternative parsing method
//           try {
//             // Simple regex replacement for single quotes
//             const simpleClean = item
//               .replace(/\n/g, '')
//               .replace(/\s+/g, ' ')
//               .replace(/'/g, '"')
//               .replace(/new ObjectId\("([^"]+)"\)/g, '"$1"')
//               .replace(/ObjectId\("([^"]+)"\)/g, '"$1"');
            
//             const parsed = JSON.parse(simpleClean);
//             result.push(parsed);
//           } catch (e2) {
//             console.error('Alternative parsing also failed:', e2.message);
//             // Return null to be filtered out
//             result.push(null);
//           }
//         }
//       }
      
//       return result.filter(item => item !== null);
//     };

//     // ------------------ Aggregate totals ------------------
//     const annualTotals = {
//       grossIncome: 0,
//       taxableIncome: 0,
//       totalPAYE: 0,
//       totalUIF: 0,
//       totalPension: 0,
//       totalMedical: 0,
//       totalBonus: 0,
//       totalAllowances: 0,
//       netIncome: 0,
//       sarsCodeTotals: new Map(),
//     };

//     // Initialize all SARS codes with 0
//     Object.values(SARS_SOURCE_CODES).forEach(code => {
//       annualTotals.sarsCodeTotals.set(code, 0);
//     });

//     payslips.forEach((ps) => {
//       const gross = ps.totals?.gross || 0;
//       const net = ps.totals?.net || 0;
//       annualTotals.grossIncome += gross;
//       annualTotals.netIncome += net;

//       // Map gross salary to 3601
//       const prevSalary = annualTotals.sarsCodeTotals.get(SARS_SOURCE_CODES.INCOME_SALARY) || 0;
//       annualTotals.sarsCodeTotals.set(SARS_SOURCE_CODES.INCOME_SALARY, prevSalary + gross);

//       // Parse deductions if they're strings
//       const deductions = parseStringifiedArray(ps.deductions || []);
      
//       // Handle payslip deductions
//       deductions?.forEach((d) => {
//         if (!d || typeof d !== 'object') return;
        
//         const amt = d.amount || 0;
//         const type = d.type || '';
                
//         switch (type) {
//           case 'tax':
//             annualTotals.totalPAYE += amt;
//             annualTotals.sarsCodeTotals.set(SARS_SOURCE_CODES.TAX_PAYE, amt + (annualTotals.sarsCodeTotals.get(SARS_SOURCE_CODES.TAX_PAYE) || 0));
//             break;
//           case 'uif':
//             annualTotals.totalUIF += amt;
//             annualTotals.sarsCodeTotals.set(SARS_SOURCE_CODES.UIF, amt + (annualTotals.sarsCodeTotals.get(SARS_SOURCE_CODES.UIF) || 0));
//             break;
//           case 'pension':
//             annualTotals.totalPension += amt;
//             annualTotals.sarsCodeTotals.set(SARS_SOURCE_CODES.PENSION_FUND, amt + (annualTotals.sarsCodeTotals.get(SARS_SOURCE_CODES.PENSION_FUND) || 0));
//             break;
//           case 'medical':
//             annualTotals.totalMedical += amt;
//             annualTotals.sarsCodeTotals.set(SARS_SOURCE_CODES.MEDICAL_AID_CONTRIB, amt + (annualTotals.sarsCodeTotals.get(SARS_SOURCE_CODES.MEDICAL_AID_CONTRIB) || 0));
//             break;
//           case 'bonus':
//             annualTotals.totalBonus += amt;
//             annualTotals.sarsCodeTotals.set(SARS_SOURCE_CODES.BONUS, amt + (annualTotals.sarsCodeTotals.get(SARS_SOURCE_CODES.BONUS) || 0));
//             break;
//           case 'allowance':
//             annualTotals.totalAllowances += amt;
//             annualTotals.sarsCodeTotals.set(SARS_SOURCE_CODES.ALLOWANCES, amt + (annualTotals.sarsCodeTotals.get(SARS_SOURCE_CODES.ALLOWANCES) || 0));
//             break;
//           default:
//             // Other taxable income if needed
//             const prevOther = annualTotals.sarsCodeTotals.get(SARS_SOURCE_CODES.OTHER_TAXABLE) || 0;
//             annualTotals.sarsCodeTotals.set(SARS_SOURCE_CODES.OTHER_TAXABLE, prevOther + amt);
//         }
//       });

//       // Also check earnings for bonus and allowances
//       const earnings = parseStringifiedArray(ps.earnings || []);
      
//       earnings?.forEach((e) => {
//         if (!e || typeof e !== 'object') return;
        
//         const amt = e.amount || 0;
//         const type = e.type || '';
                
//         if (type === 'bonus') {
//           annualTotals.totalBonus += amt;
//           annualTotals.sarsCodeTotals.set(SARS_SOURCE_CODES.BONUS, amt + (annualTotals.sarsCodeTotals.get(SARS_SOURCE_CODES.BONUS) || 0));
//         } else if (type === 'allowance') {
//           annualTotals.totalAllowances += amt;
//           annualTotals.sarsCodeTotals.set(SARS_SOURCE_CODES.ALLOWANCES, amt + (annualTotals.sarsCodeTotals.get(SARS_SOURCE_CODES.ALLOWANCES) || 0));
//         }
//         // Basic salary is already accounted for in gross income
//       });
//     });

//     // ------------------ Taxable income ------------------
//     // Taxable income = gross income minus allowable retirement contributions (capped at 27.5%)
//     const retirementDeduction = calculateRetirementDeduction(
//       annualTotals.grossIncome,
//       annualTotals.totalPension
//     );
//     annualTotals.taxableIncome = annualTotals.grossIncome - retirementDeduction;

//     // ------------------ Employee Data ------------------
//     const employeeData = {
//       name: `${employee.firstName || employee.learnerName || ''} ${employee.lastName || employee.surname || ''}`.trim(),
//       idNumber: employee.identityNumber || employee.idNumber || '',
//       taxNumber: employee.taxDetails?.taxNumber || '',
//       address: employee.address || {},
//     };

//     // ------------------ Prepare IRP5 ------------------
//     // Convert Map to plain object for storage
//     const sarsBreakdown = {};
//     annualTotals.sarsCodeTotals.forEach((value, key) => {
//       if (value > 0) {
//         sarsBreakdown[key] = value;
//       }
//     });

//     // Remove sarsCodeTotals from annualTotals for clean storage
//     const { sarsCodeTotals, ...cleanTotals } = annualTotals;

//     const irp5Data = {
//       employee: employeeId,
//       company: company._id,
//       type: 'IRP5',
//       taxYear,
//       data: {
//         employee: employeeData,
//         employer: {
//           name: company.name,
//           taxNumber: company.taxNumber,
//           address: company.address,
//         },
//         taxYearPeriod: `${startDate.toISOString().slice(0, 10)} to ${endDate.toISOString().slice(0, 10)}`,
//         annualTotals: cleanTotals,
//         sarsBreakdown: sarsBreakdown,
//         payslips: payslips.map((ps) => {
//           const deductions = parseStringifiedArray(ps.deductions || []);
//           const earnings = parseStringifiedArray(ps.earnings || []);
          
//           return {
//             period: ps.period,
//             payrun: ps.payrun?._id || null,
//             gross: ps.totals?.gross || 0,
//             net: ps.totals?.net || 0,
//             deductions: deductions,
//             earnings: earnings,
//             totals: ps.totals || {}
//           };
//         }),
//       },
//       generatedAt: new Date(),
//       status: 'generated',
//     };

//     const upsertedFiling = await Filing.findOneAndUpdate(
//       { employee: employeeId, taxYear, type: 'IRP5' },
//       { $set: irp5Data },
//       { new: true, upsert: true, setDefaultsOnInsert: true }
//     );

//     return res.json({ 
//       message: 'IRP5 generated successfully', 
//       irp5: upsertedFiling,
//       summary: {
//         taxYear,
//         employeeName: employeeData.name,
//         grossIncome: cleanTotals.grossIncome,
//         taxableIncome: cleanTotals.taxableIncome,
//         totalPAYE: cleanTotals.totalPAYE,
//         totalUIF: cleanTotals.totalUIF,
//         payslipCount: payslips.length
//       }
//     });
//   } catch (err) {
//     console.error('IRP5 generation error:', err);
//     return res.status(500).json({ message: 'Server error', error: err.message });
//   }
// };

// const submitEMP201 = async (req, res) => {
//   try {
//     // Validate input
//     const errors = validationResult(req);
//     if (!errors.isEmpty()) {
//       return res.status(400).json({ errors: errors.array() });
//     }

//     const { period, submissionData } = req.body;
    
//     const filing = await Filing.findOne({
//       company: req.user.company,
//       period,
//       type: 'EMP201'
//     });

//     if (!filing) {
//       return res.status(404).json({ message: 'EMP201 not found for this period' });
//     }

//     if (filing.status === 'submitted') {
//       return res.status(400).json({ message: 'EMP201 already submitted for this period' });
//     }

//     filing.status = 'submitted';
//     filing.submittedAt = new Date();
//     filing.submissionData = submissionData;
    
//     await filing.save();

//     res.json({ 
//       message: 'EMP201 submitted successfully to SARS', 
//       filing 
//     });
//   } catch (error) {
//     res.status(500).json({ message: 'Submission failed', error: error.message });
//   }
// };

// const getFilingHistory = async (req, res) => {
//   try {
//     const { type, year, status } = req.query;
//     const company = await Company.findOne({})
//     if (!company) {
//       return res.status(404).json({ message: "Company not found" });
//     }

//     const query = { company: company._id };
//     if (type) query.type = type;
//     if (year) query.taxYear = { $regex: `^${year}` };
//     if (status) query.status = status;

//     const filings = await Filing.find(query)
//       .populate('company')
//       .sort({ createdAt: -1 });

//     res.json({ filings });
//   } catch (error) {
//     res.status(500).json({ message: 'Server error', error: error.message });
//   }
// };

// const getSingleFiling = async (req, res) => {
//   try {
//     const { id } = req.params;
    
//     const filing = await Filing.findById(id).populate('company')
    
//     if (!filing) {
//       return res.status(404).json({ message: "Filing not found" });
//     }

//     res.json({ filing });
//   } catch (error) {
//     res.status(500).json({ message: 'Server error', error: error.message });
//   }
// };

// // Download endpoints
// const downloadEMP201 = async (req, res) => {
//   try {
//     const { period } = req.query;
//     if (!period) return res.status(400).send('Missing period');

//     const filing = await Filing.findOne({
//       company: req.user.company,
//       period,
//       type: 'EMP201'
//     });

//     if (!filing) {
//       return res.status(404).send('EMP201 not found for this period');
//     }

//     // Generate CSV
//     const headers = ['Description', 'Amount'];
//     const rows = [
//       ['Total Employees', filing.totals.totalEmployees],
//       ['Total Gross Pay', filing.totals.totalGross.toFixed(2)],
//       ['Total PAYE', filing.totals.totalPAYE.toFixed(2)],
//       ['Total UIF (Employee)', filing.totals.totalUIF.toFixed(2)],
//       ['Total SDL (Employee)', filing.totals.totalSDL.toFixed(2)],
//       ['Total UIF (Employer)', filing.totals.totalEmployerUIF.toFixed(2)],
//       ['Total SDL (Employer)', filing.totals.totalEmployerSDL.toFixed(2)],
//       ['Total Net Pay', filing.totals.totalNet.toFixed(2)],
//       ['Total Liability', (filing.totals.totalPAYE + filing.totals.totalUIF + filing.totals.totalSDL + filing.totals.totalEmployerUIF + filing.totals.totalEmployerSDL).toFixed(2)]
//     ];

//     const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    
//     res.setHeader('Content-Type', 'text/csv');
//     res.setHeader('Content-Disposition', `attachment; filename=EMP201_${period}.csv`);
//     return res.send(csv);
//   } catch (error) {
//     return res.status(500).send('Failed to download EMP201');
//   }
// };

// const downloadIRP5 = async (req, res) => {
//   try {
//     const { employeeId, taxYear } = req.query;
//     if (!employeeId || !taxYear) return res.status(400).send('Missing employeeId or taxYear');
    
//     const filing = await Filing.findOne({
//       employee: employeeId,
//       taxYear,
//       type: 'IRP5'
//     }).populate('employee', 'personalDetails.firstName personalDetails.lastName personalDetails.idNumber taxDetails.taxNumber')
//       .populate('company', 'name taxNumber address');

//     if (!filing) {
//       return res.status(404).send('IRP5 not found');
//     }

//     const headers = ['Field', 'Value'];
//     const rows = [
//       ['Employee Name', `${filing.employee.personalDetails.firstName} ${filing.employee.personalDetails.lastName}`],
//       ['ID Number', filing.employee.personalDetails.idNumber],
//       ['Tax Number', filing.employee.taxDetails.taxNumber],
//       ['Tax Year', filing.taxYear],
//       ['Gross Income', filing.data.annualTotals.grossIncome.toFixed(2)],
//       ['Taxable Income', filing.data.annualTotals.taxableIncome.toFixed(2)],
//       ['Total PAYE', filing.data.annualTotals.totalPAYE.toFixed(2)],
//       ['Total UIF', filing.data.annualTotals.totalUIF.toFixed(2)],
//       ['Pension Contributions', filing.data.annualTotals.totalPension.toFixed(2)],
//       ['Medical Contributions', filing.data.annualTotals.totalMedical.toFixed(2)],
//       ['Total Deductions', filing.data.annualTotals.totalDeductions.toFixed(2)],
//       ['Net Income', filing.data.annualTotals.netIncome.toFixed(2)],
//       ['Employer Name', filing.company.name],
//       ['Employer Tax Number', filing.company.taxNumber],
//       ['Employer Address', filing.company.address]
//     ];

//     const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    
//     res.setHeader('Content-Type', 'text/csv');
//     res.setHeader('Content-Disposition', `attachment; filename=IRP5_${employeeId}_${taxYear}.csv`);
//     return res.send(csv);
//   } catch (error) {
//     return res.status(500).send('Failed to download IRP5');
//   }
// };

// // ===== ADDITIONAL CONTROLLER FUNCTIONS FOR EXTENDED ROUTES =====

// const getMyIRP5 = async (req, res) => {
//   try {
//     const { taxYear = new Date().getFullYear() } = req.query;
    
//     const filing = await Filing.findOne({
//       employee: req.user._id,
//       taxYear,
//       type: 'IRP5'
//     }).populate('company', 'name taxNumber address');

//     if (!filing) {
//       return res.status(404).json({ message: 'No IRP5 found for this tax year' });
//     }

//     res.json({ irp5: filing });
//   } catch (error) {
//     res.status(500).json({ message: 'Server error', error: error.message });
//   }
// };

// const getMyFilingHistory = async (req, res) => {
//   try {
//     const filings = await Filing.find({
//       employee: req.user._id,
//       type: 'IRP5'
//     }).populate('company', 'name')
//       .sort({ taxYear: -1 });

//     res.json({ filings });
//   } catch (error) {
//     res.status(500).json({ message: 'Server error', error: error.message });
//   }
// };

// const getFilingById = async (req, res) => {
//   try {
//     const { id } = req.params;
    
//     const filing = await Filing.findOne({
//       _id: id,
//       company: req.user.company
//     })
//     .populate('employee', 'personalDetails.firstName personalDetails.lastName personalDetails.idNumber')
//     .populate('company', 'name taxNumber address');

//     if (!filing) {
//       return res.status(404).json({ message: 'Filing not found' });
//     }

//     res.json({ filing });
//   } catch (error) {
//     res.status(500).json({ message: 'Server error', error: error.message });
//   }
// };

// const generateBulkIRP5 = async (req, res) => {
//   try {
//     const { employeeIds, taxYear } = req.body;
    
//     if (!employeeIds || !Array.isArray(employeeIds) || employeeIds.length === 0) {
//       return res.status(400).json({ message: 'Employee IDs array required' });
//     }

//     const results = {
//       successful: [],
//       failed: []
//     };

//     for (const employeeId of employeeIds) {
//       try {
//         // Reuse the existing generateIRP5 logic
//         const employee = await Employee.findById(employeeId);
//         if (!employee || employee.company.toString() !== req.user.company.toString()) {
//           results.failed.push({ employeeId, error: 'Employee not found or access denied' });
//           continue;
//         }

//         const { startDate, endDate } = getTaxYearDates(taxYear);
//         const payslips = await Payslip.find({
//           employee: employeeId,
//           'period.startDate': { $gte: startDate, $lte: endDate }
//         });

//         if (payslips.length === 0) {
//           results.failed.push({ employeeId, error: 'No payslips found for tax year' });
//           continue;
//         }

//         // Create IRP5 filing
//         const irp5Data = {
//           employee: employeeId,
//           company: req.user.company,
//           type: 'IRP5',
//           taxYear,
//           data: {
//             employee: {
//               name: `${employee.personalDetails.firstName} ${employee.personalDetails.lastName}`,
//               idNumber: employee.personalDetails.idNumber
//             },
//             employer: {
//               name: req.user.company.name // This should be populated from company data
//             }
//           },
//           status: 'generated',
//           generatedAt: new Date()
//         };

//         let irp5 = await Filing.findOne({ employee: employeeId, taxYear, type: 'IRP5' });
        
//         if (irp5) {
//           irp5 = await Filing.findByIdAndUpdate(irp5._id, irp5Data, { new: true });
//         } else {
//           irp5 = new Filing(irp5Data);
//           await irp5.save();
//         }

//         results.successful.push({
//           employeeId,
//           employeeName: `${employee.personalDetails.firstName} ${employee.personalDetails.lastName}`,
//           filingId: irp5._id
//         });

//       } catch (error) {
//         results.failed.push({ employeeId, error: error.message });
//       }
//     }

//     res.json({
//       message: `Bulk IRP5 generation completed. Successful: ${results.successful.length}, Failed: ${results.failed.length}`,
//       results
//     });

//   } catch (error) {
//     res.status(500).json({ message: 'Server error', error: error.message });
//   }
// };

// const getQuarterlyReports = async (req, res) => {
//   try {
//     const { year = new Date().getFullYear(), quarter } = req.query;
    
//     const quarters = {
//       '1': ['01', '02', '03'],
//       '2': ['04', '05', '06'],
//       '3': ['07', '08', '09'],
//       '4': ['10', '11', '12']
//     };

//     const periods = quarters[quarter]?.map(month => `${year}-${month}`) || [];
    
//     const filings = await Filing.find({
//       company: req.user.company,
//       period: { $in: periods },
//       type: 'EMP201'
//     }).sort({ period: 1 });

//     const report = {
//       quarter: quarter || 'all',
//       year,
//       totalFilings: filings.length,
//       totalLiability: 0,
//       totalPAYE: 0,
//       totalUIF: 0,
//       totalSDL: 0,
//       filings: filings.map(f => ({
//         period: f.period,
//         status: f.status,
//         liability: f.totals.totalLiability,
//         paye: f.totals.totalPAYE,
//         uif: f.totals.totalUIF + f.totals.totalEmployerUIF,
//         sdl: f.totals.totalSDL + f.totals.totalEmployerSDL
//       }))
//     };

//     report.totalLiability = report.filings.reduce((sum, f) => sum + f.liability, 0);
//     report.totalPAYE = report.filings.reduce((sum, f) => sum + f.paye, 0);
//     report.totalUIF = report.filings.reduce((sum, f) => sum + f.uif, 0);
//     report.totalSDL = report.filings.reduce((sum, f) => sum + f.sdl, 0);

//     res.json({ report });
//   } catch (error) {
//     res.status(500).json({ message: 'Server error', error: error.message });
//   }
// };

// const deleteFiling = async (req, res) => {
//   try {
//     const { id } = req.params;

//     const filing = await Filing.findOne({
//       _id: id,
//       company: req.user.company
//     });

//     if (!filing) {
//       return res.status(404).json({ message: 'Filing not found' });
//     }

//     await Filing.findByIdAndDelete(id);

//     res.json({
//       message: 'Filing deleted successfully',
//       filingId: id
//     });
//   } catch (error) {
//     res.status(500).json({
//       message: 'Failed to delete filing',
//       error: error.message
//     });
//   }
// };

// // Error Handling Middleware
// const errorHandler = (err, req, res, next) => {
//   console.error(err.stack);

//   if (err.name === 'ValidationError') {
//     return res.status(400).json({
//       message: 'Validation Error',
//       errors: Object.values(err.errors).map(e => e.message)
//     });
//   }

//   if (err.name === 'CastError') {
//     return res.status(400).json({ message: 'Invalid ID format' });
//   }

//   if (err.name === 'JsonWebTokenError') {
//     return res.status(401).json({ message: 'Invalid token' });
//   }

//   res.status(500).json({ 
//     message: 'Something went wrong!',
//     error: process.env.NODE_ENV === 'production' ? {} : err.message 
//   });
// };

// module.exports = {
//   // Main functions
//   getFilingPeriods,
//   generateEMP201,
//   generateIRP5,
//   downloadEMP201,
//   downloadIRP5,
//   submitEMP201,
//   getFilingHistory,
//   getSingleFiling,
//   deleteFiling,
  
//   // Additional functions
//   getMyIRP5,
//   getMyFilingHistory,
//   getFilingById,
//   generateBulkIRP5,
//   getQuarterlyReports,
  
//   // Middleware and utilities
//   validateEMP201,
//   validateIRP5,
//   validateSubmitEMP201,
//   errorHandler,
//   calculateEMP201Totals,
//   updateFilingStatus
// };







// controllers/filingController.js
const mongoose = require('mongoose');
const Filing = require('../models/Filing');
const Payrun = require('../models/Payrun');
const Payslip = require('../models/Payslip');
const Company = require('../models/Company');
const User = require('../models/user');
const Learner = require('../models/learner');
const { validationResult } = require('express-validator');
const { body } = require("express-validator");

// ==================== VALIDATION RULES ====================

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
  body('submissionData').optional().isObject()
];

// ==================== UTILITY FUNCTIONS ====================

/**
 * Get South African tax year dates (March to February)
 */
const getTaxYearDates = (year) => {
  const taxYear = parseInt(year);
  return {
    startDate: new Date(Date.UTC(taxYear, 2, 1)), // March 1st
    endDate: new Date(Date.UTC(taxYear + 1, 2, 0)) // Last day of February
  };
};

/**
 * Update filing status helper
 */
const updateFilingStatus = async (filingId, status, additionalData = {}) => {
  const updateData = { 
    status, 
    ...additionalData,
    updatedAt: new Date() 
  };
  return await Filing.findByIdAndUpdate(filingId, updateData, { new: true });
};

// ==================== MAIN CONTROLLER FUNCTIONS ====================

/**
 * Get filing periods with status
 */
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


/**
 * Generate EMP201 from existing payrun data
 */
const generateEMP201 = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const company = await Company.findOne({});
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }

    const { period } = req.body; // "2026-03"
    const [year, month] = period.split('-').map(Number);
    
    const targetMonthStart = new Date(year, month - 1, 1);
    const targetMonthEnd = new Date(year, month, 0, 23, 59, 59, 999);
    
    console.log('Generating EMP201 for:', { period, targetMonthStart, targetMonthEnd });

    // Find payruns that include this month
    const payruns = await Payrun.find({
      company: company._id,
      'payPeriod.startDate': { $lte: targetMonthEnd },  // Payrun starts before or during month
      'payPeriod.endDate': { $gte: targetMonthStart },   // Payrun ends during or after month
      status: { $in: ['processed', 'paid', 'on_going'] }
    }).populate('employees.employee', 'firstName lastName learnerName surname');

    console.log(`Found ${payruns.length} payruns covering ${period}`);

    if (payruns.length === 0) {
      return res.status(400).json({ 
        success: false,
        message: 'No processed payruns found for this period'
      });
    }

    // ✅ CORRECTED: Use FULL monthly amounts, no proration
    const totals = {
      totalEmployees: 0,
      totalGross: 0,           // Code 4001
      totalPAYE: 0,            // Code 4100
      totalUIFEmployee: 0,     // Code 4140
      totalUIFEmployer: 0,     // Code 4141
      totalSDL: 0,             // Code 4121
      totalNet: 0,
      totalLiability: 0,
      uniqueEmployeeIds: new Set()
    };

    const employeeBreakdown = [];

    for (const payrun of payruns) {
      const payrunStart = new Date(payrun.payPeriod.startDate);
      const payrunEnd = new Date(payrun.payPeriod.endDate);

      // ✅ CRITICAL: Check if this specific month is WITHIN the payrun period
      const monthIsInPayrun = (
        payrunStart <= targetMonthEnd &&   // Payrun starts before month ends
        payrunEnd >= targetMonthStart      // Payrun ends after month starts
      ); 

      if (!monthIsInPayrun) {
        console.log(`Month ${period} is not fully contained in payrun ${payrun.name}, skipping`);
        continue; // Skip if month falls outside payrun dates
      }

      // ✅ USE FULL AMOUNTS - employees get paid full salary every month
      for (const emp of payrun.employees || []) {
        // Skip zero earners
        if (!emp.totals || emp.totals.gross === 0) continue;
        
        // ✅ FULL GROSS - not prorated
        const fullGross = emp.totals.gross;  // R68,098, R31,897, etc.
        const fullNet = emp.totals.net;
        
        totals.totalGross += fullGross;
        totals.totalNet += fullNet;
        
        if (emp.employee?._id) {
          totals.uniqueEmployeeIds.add(emp.employee._id.toString());
        }

        let empPAYE = 0, empUIF = 0, empEmployerUIF = 0;

        for (const deduction of emp.deductions || []) {
          // ✅ FULL DEDUCTIONS - not prorated
          const fullAmount = deduction.amount || 0;
          
          if (deduction.type === 'paye') {
            totals.totalPAYE += fullAmount;
            empPAYE = fullAmount;
          }
          if (deduction.type === 'uif') {
            totals.totalUIFEmployee += fullAmount;
            empUIF = fullAmount;
            
            // Employer matches 1:1
            const employerUIF = deduction.employerMatch || fullAmount;
            totals.totalUIFEmployer += employerUIF;
            empEmployerUIF = employerUIF;
          }
        }
        
        // ✅ FULL SDL - 1% of full gross
        const sdlAmount = fullGross * 0.01;
        totals.totalSDL += sdlAmount;

        employeeBreakdown.push({
          employeeId: emp.employee?._id,
          employeeName: `${emp.employee?.firstName || ''} ${emp.employee?.lastName || ''}`.trim(),
          payrunName: payrun.name,
          gross: fullGross,  // ✅ Full amount
          paye: Math.round(empPAYE * 100) / 100,
          uifEmployee: Math.round(empUIF * 100) / 100,
          uifEmployer: Math.round(empEmployerUIF * 100) / 100,
          sdl: Math.round(sdlAmount * 100) / 100
        });
      }
    }

    totals.totalEmployees = totals.uniqueEmployeeIds.size;
    
    // ✅ SARS EMP201 liability - FULL amounts
    totals.totalLiability = 
      totals.totalPAYE +
      totals.totalUIFEmployee +
      totals.totalUIFEmployer +
      totals.totalSDL;

    // Create filing
    const filingData = {
      period,
      company: company._id,
      type: 'EMP201',
      totals: {
        totalEmployees: totals.totalEmployees,
        totalGross: Math.round(totals.totalGross * 100) / 100,
        totalPAYE: Math.round(totals.totalPAYE * 100) / 100,
        totalUIF: Math.round(totals.totalUIFEmployee * 100) / 100,
        totalSDL: Math.round(totals.totalSDL * 100) / 100,
        totalEmployerUIF: Math.round(totals.totalUIFEmployer * 100) / 100,
        totalNet: Math.round(totals.totalNet * 100) / 100,
        totalLiability: Math.round(totals.totalLiability * 100) / 100
      },
      data: {
        companyDetails: {
          name: company.name,
          taxNumber: company.taxNumber,
          uifNumber: company.uifNumber,
          sdlNumber: company.sdlNumber,
          payeReference: company.payeReference
        },
        sarsCodes: {
          '4001': 'Gross Remuneration',
          '4002': 'Number of Employees', 
          '4100': 'PAYE',
          '4140': 'UIF (Employee)',
          '4141': 'UIF (Employer)',
          '4121': 'SDL (Employer)',
          '4010': 'Total Liability'
        },
        employeeBreakdown,
        generatedAt: new Date(),
        note: 'Full monthly amounts - employees paid full salary each month'
      },
      dueDate: new Date(year, month, 7),
      status: 'generated',
      generatedAt: new Date()
    };

    // Save filing
    let filing = await Filing.findOneAndUpdate(
      { company: company._id, period, type: 'EMP201' },
      filingData,
      { upsert: true, new: true }
    );

    res.json({ 
      success: true,
      message: 'EMP201 generated successfully - FULL MONTHLY AMOUNTS', 
      filing: {
        ...filing.toObject(),
        totals: filingData.totals
      },
      sarsSummary: {
        period,
        codes: {
          '4001': { description: 'Gross Remuneration', amount: Math.round(totals.totalGross * 100) / 100 },
          '4002': { description: 'Number of Employees', count: totals.totalEmployees },
          '4100': { description: 'PAYE', amount: Math.round(totals.totalPAYE * 100) / 100 },
          '4140': { description: 'UIF (Employee)', amount: Math.round(totals.totalUIFEmployee * 100) / 100 },
          '4141': { description: 'UIF (Employer)', amount: Math.round(totals.totalUIFEmployer * 100) / 100 },
          '4121': { description: 'SDL (Employer)', amount: Math.round(totals.totalSDL * 100) / 100 },
          '4010': { description: 'Total Liability', amount: Math.round(totals.totalLiability * 100) / 100 }
        }
      }
    });
  } catch (error) {
    console.error('EMP201 generation error:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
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

/**
 * Generate IRP5 from existing payslip data
 */
const generateIRP5 = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { employeeId, taxYear } = req.body;
    const company = await Company.findOne({});
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }
    const companyId = company._id;

    // Find employee with ALL needed fields
    let employee = await User.findById(employeeId)
      .select('firstName lastName learnerName surname personalDetails taxDetails employmentDetails identityNumber');
    
    if (!employee) {
      employee = await Learner.findById(employeeId)
        .select('learnerName surname personalDetails taxDetails employmentDetails idNumber');
    }

    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    // Calculate tax year dates (March to February)
    const taxYearStart = new Date(Date.UTC(parseInt(taxYear), 2, 1));
    const taxYearEnd = new Date(Date.UTC(parseInt(taxYear) + 1, 2, 0));

    // Find payslips
    const payslips = await Payslip.find({
      employee: employeeId,
      'period.startDate': { $gte: taxYearStart, $lte: taxYearEnd }
    }).populate('payrun', 'name status');

    if (payslips.length === 0) {
      return res.status(400).json({ success: false, message: 'No payslips found for this tax year' });
    }

    // Aggregate calculations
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
      overtime: 0,
      leavePayouts: 0,
      otherDeductions: 0
    };

    // SARS source codes mapping - INITIALIZE ALL
    const sarsBreakdown = {
      '3601': 0, // Salary
      '3605': 0, // Bonus
      '3610': 0, // Allowances
      '3615': 0, // Overtime
      '3701': 0, // Leave payouts
      '3801': 0, // Other income
      '4102': 0, // PAYE
      '4141': 0, // UIF
      '4001': 0, // Pension
      '4005': 0, // Medical Aid
      '4024': 0  // Other deductions
    };

    // Sum up payslip data
    payslips.forEach(payslip => {
      annualTotals.grossIncome += payslip.totals?.gross || 0;
      annualTotals.netIncome += payslip.totals?.net || 0;
      
      if (payslip.earnings) {
        sarsBreakdown['3601'] += payslip.earnings.basic || 0;
        sarsBreakdown['3605'] += payslip.earnings.bonus || 0;
        sarsBreakdown['3610'] += payslip.earnings.allowances || 0;
        sarsBreakdown['3615'] += payslip.earnings.overtime || 0;
        sarsBreakdown['3701'] += payslip.earnings.leavePayout || 0;
        sarsBreakdown['3801'] += payslip.earnings.other || 0;
        
        annualTotals.totalBonus += payslip.earnings.bonus || 0;
        annualTotals.totalAllowances += payslip.earnings.allowances || 0;
        annualTotals.overtime += payslip.earnings.overtime || 0;
        annualTotals.leavePayouts += payslip.earnings.leavePayout || 0;
      }
      
      if (payslip.deductions) {
        sarsBreakdown['4102'] += payslip.deductions.paye || 0;
        sarsBreakdown['4141'] += payslip.deductions.uif || 0;
        sarsBreakdown['4001'] += payslip.deductions.pension || 0;
        sarsBreakdown['4005'] += payslip.deductions.medicalAid || 0;
        sarsBreakdown['4024'] += payslip.deductions.other || 0;
        
        annualTotals.totalPAYE += payslip.deductions.paye || 0;
        annualTotals.totalUIF += payslip.deductions.uif || 0;
        annualTotals.totalPension += payslip.deductions.pension || 0;
        annualTotals.totalMedical += payslip.deductions.medicalAid || 0;
        annualTotals.otherDeductions += payslip.deductions.other || 0;
      }
      
      if (payslip.taxDetails) {
        annualTotals.taxableIncome += payslip.taxDetails.annualEquivalent || 0;
      }
    });

    if (annualTotals.taxableIncome === 0) {
      annualTotals.taxableIncome = annualTotals.grossIncome;
    }

    // CRITICAL FIX: Properly extract ID number and tax number
    const employeeData = {
      id: employee._id,
      name: `${employee.firstName || employee.learnerName || ''} ${employee.lastName || employee.surname || ''}`.trim(),
      // User uses identityNumber, Learner uses idNumber
      idNumber: employee.identityNumber || employee.idNumber || employee.personalDetails?.idNumber || '',
      taxNumber: employee.taxDetails?.taxNumber || '',
      employmentType: employee.employmentDetails?.employmentType || 'full-time',
      address: employee.personalDetails?.address || employee.address || {},
      employmentStart: employee.employmentDetails?.startDate
    };

    // Create IRP5 filing
    const filingData = {
      employee: employeeId,
      company: companyId,
      type: 'IRP5',
      taxYear: taxYear.toString(),
      totals: {
        totalGross: Math.round(annualTotals.grossIncome * 100) / 100,
        totalPAYE: Math.round(annualTotals.totalPAYE * 100) / 100,
        totalUIF: Math.round(annualTotals.totalUIF * 100) / 100,
        totalNet: Math.round(annualTotals.netIncome * 100) / 100
      },
      data: {
        employee: employeeData,
        employer: {
          id: company?._id,
          name: company?.name,
          taxNumber: company?.taxNumber,
          payeReference: company?.payeReference || '',
          uifNumber: company?.uifNumber,
          sdlNumber: company?.sdlNumber,
          address: company?.address
        },
        taxYear: taxYear.toString(),
        taxYearPeriod: {
          startDate: taxYearStart,
          endDate: taxYearEnd
        },
        annualTotals: {
          grossIncome: Math.round(annualTotals.grossIncome * 100) / 100,
          taxableIncome: Math.round(annualTotals.taxableIncome * 100) / 100,
          netIncome: Math.round(annualTotals.netIncome * 100) / 100,
          paye: Math.round(annualTotals.totalPAYE * 100) / 100,
          uif: Math.round(annualTotals.totalUIF * 100) / 100,
          pension: Math.round(annualTotals.totalPension * 100) / 100,
          medical: Math.round(annualTotals.totalMedical * 100) / 100,
          bonus: Math.round(annualTotals.totalBonus * 100) / 100,
          allowances: Math.round(annualTotals.totalAllowances * 100) / 100,
          overtime: Math.round(annualTotals.overtime * 100) / 100,
          leavePayouts: Math.round(annualTotals.leavePayouts * 100) / 100,
          otherDeductions: Math.round(annualTotals.otherDeductions * 100) / 100
        },
        // CRITICAL: Include sarsBreakdown with all codes
        sarsBreakdown: Object.fromEntries(
          Object.entries(sarsBreakdown)
            .map(([code, value]) => [code, Math.round(value * 100) / 100])
        ),
        payslipSummary: payslips.map(p => ({
          id: p._id,
          period: p.period,
          gross: p.totals?.gross,
          net: p.totals?.net,
          paye: p.deductions?.paye,
          payrunId: p.payrun?._id,
          payrunName: p.payrun?.name
        })),
        calculationDate: new Date()
      },
      status: 'generated',
      generatedAt: new Date()
    };

    // Upsert filing
    let filing = await Filing.findOne({ employee: employeeId, taxYear, type: 'IRP5' });

    if (filing) {
      filing = await Filing.findByIdAndUpdate(filing._id, filingData, { new: true });
    } else {
      filing = new Filing(filingData);
      await filing.save();
    }

    res.json({
      success: true,
      message: 'IRP5 generated successfully',
      filing,
      summary: {
        employeeName: employeeData.name,
        taxYear,
        grossIncome: annualTotals.grossIncome,
        taxableIncome: annualTotals.taxableIncome,
        totalPAYE: annualTotals.totalPAYE,
        payslipCount: payslips.length,
        netIncome: annualTotals.netIncome
      }
    });
  } catch (error) {
    console.error('IRP5 generation error:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

/**
 * Submit EMP201 to SARS (mock submission)
 */
const submitEMP201 = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { period } = req.body;
    const companyId = req.user.company;
    
    const filing = await Filing.findOne({
      company: companyId,
      period,
      type: 'EMP201'
    });

    if (!filing) {
      return res.status(404).json({ 
        success: false,
        message: 'EMP201 not found for this period. Please generate it first.' 
      });
    }

    if (filing.status === 'submitted' || filing.status === 'filed') {
      return res.status(400).json({ 
        success: false,
        message: `EMP201 already ${filing.status} for this period` 
      });
    }

    // Generate mock SARS reference
    const referenceNumber = `SARS${Date.now()}${Math.floor(Math.random() * 1000)}`;

    filing.status = 'submitted';
    filing.submittedAt = new Date();
    filing.submissionData = {
      referenceNumber,
      submissionDate: new Date(),
      submittedBy: req.user._id,
      method: 'eFiling'
    };
    
    await filing.save();

    res.json({ 
      success: true,
      message: 'EMP201 submitted successfully to SARS', 
      filing: {
        id: filing._id,
        period: filing.period,
        status: filing.status,
        referenceNumber,
        submittedAt: filing.submittedAt
      }
    });
  } catch (error) {
    console.error('EMP201 submission error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Submission failed', 
      error: error.message 
    });
  }
};

/**
 * Get filing history with pagination
 */
const getFilingHistory = async (req, res) => {
  try {
    const { type, year, status, page = 1, limit = 20 } = req.query;
    const company = await Company.findOne({})

       if (!company) {
        return res.status(404).json({ message: "Company not found" });
       }

    const query = { company: company._id };
    
    if (type) query.type = type;
    if (year) {
      if (type === 'EMP201') {
        query.period = { $regex: `^${year}` };
      } else {
        query.taxYear = year;
      }
    }
    if (status) query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [filings, total] = await Promise.all([
      Filing.find(query)
        .populate('employee', 'firstName lastName learnerName surname')
        .populate('company', 'name taxNumber uifNumber sdlNumber address')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Filing.countDocuments(query)
    ]);

    res.json({ 
      success: true,
      filings,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching filing history:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
};


/**
 * Get single filing by ID
 */
const getFilingById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const filing = await Filing.findById(id)
      .populate('employee', 'firstName lastName learnerName surname personalDetails taxDetails employmentDetails identityNumber idNumber')
      .populate('company', 'name taxNumber address payeReference uifNumber sdlNumber');

    if (!filing) {
      return res.status(404).json({ success: false, message: 'Filing not found' });
    }

    // Transform data to ensure frontend gets correct structure
    const responseData = {
      ...filing.toObject(),
      data: {
        ...filing.data,
        // Ensure sarsBreakdown exists
        sarsBreakdown: filing.data?.sarsBreakdown || {
          '3601': filing.data?.annualTotals?.grossIncome || 0,
          '4102': filing.data?.annualTotals?.paye || 0,
          '4141': filing.data?.annualTotals?.uif || 0,
          '4001': filing.data?.annualTotals?.pension || 0,
          '4005': filing.data?.annualTotals?.medical || 0
        },
        // Ensure employee has all fields
        employee: {
          ...filing.data?.employee,
          idNumber: filing.data?.employee?.idNumber || filing.employee?.identityNumber || filing.employee?.idNumber || 'N/A',
          taxNumber: filing.data?.employee?.taxNumber || filing.employee?.taxDetails?.taxNumber || 'N/A',
          employmentType: filing.employee?.employmentDetails?.employmentType || 'N/A'
        },
        // Ensure employer has payeReference
        employer: {
          ...filing.data?.employer,
          payeReference: filing.company?.payeReference || 'N/A'
        }
      }
    };

    res.json({ 
      success: true,
      filing: responseData 
    });
  } catch (error) {
    console.error('Error fetching filing:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// const getFilingById = async (req, res) => {
//   try {
//     const { id } = req.params;
    
//     const filing = await Filing.findById(id)
//       .populate('employee', 'firstName lastName learnerName surname personalDetails taxDetails')
//       .populate('company', 'name taxNumber address payeReference uifNumber sdlNumber');

//     if (!filing) {
//       return res.status(404).json({ 
//         success: false,
//         message: 'Filing not found' 
//       });
//     }

//     // Check authorization
//     if (filing.company.toString() !== req.user.company?.toString()) {
//       return res.status(403).json({ 
//         success: false,
//         message: 'Access denied' 
//       });
//     }

//     res.json({ 
//       success: true,
//       filing 
//     });
//   } catch (error) {
//     console.error('Error fetching filing:', error);
//     res.status(500).json({ 
//       success: false,
//       message: 'Server error', 
//       error: error.message 
//     });
//   }
// };

/**
 * Get my IRP5 (employee self-service)
 */
const getMyIRP5 = async (req, res) => {
  try {
    const { taxYear = new Date().getFullYear() } = req.query;
    
    const filing = await Filing.findOne({
      employee: req.user._id,
      taxYear: taxYear.toString(),
      type: 'IRP5'
    }).populate('company', 'name taxNumber');

    if (!filing) {
      return res.status(404).json({ 
        success: false,
        message: 'No IRP5 found for this tax year' 
      });
    }

    res.json({ 
      success: true,
      irp5: filing 
    });
  } catch (error) {
    console.error('Error fetching my IRP5:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
};

/**
 * Get my filing history (employee self-service)
 */
const getMyFilingHistory = async (req, res) => {
  try {
    const filings = await Filing.find({
      employee: req.user._id,
      type: 'IRP5'
    }).populate('company', 'name')
      .sort({ taxYear: -1 });

    res.json({ 
      success: true,
      filings 
    });
  } catch (error) {
    console.error('Error fetching my filing history:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
};

/**
 * Generate bulk IRP5 for multiple employees
 */
const generateBulkIRP5 = async (req, res) => {
  try {
    const { employeeIds, taxYear } = req.body;
    
    if (!employeeIds || !Array.isArray(employeeIds) || employeeIds.length === 0) {
      return res.status(400).json({ 
        success: false,
        message: 'Employee IDs array required' 
      });
    }

    const results = {
      successful: [],
      failed: []
    };

    for (const employeeId of employeeIds) {
      try {
        // Create mock request for each employee
        const mockReq = {
          body: { employeeId, taxYear },
          user: req.user
        };
        
        const mockRes = {
          json: (data) => {
            if (data.success) {
              results.successful.push({
                employeeId,
                filingId: data.filing?._id,
                employeeName: data.summary?.employeeName,
                message: 'Success'
              });
            } else {
              results.failed.push({
                employeeId,
                error: data.message || 'Unknown error'
              });
            }
          },
          status: () => mockRes
        };

        await generateIRP5(mockReq, mockRes);
      } catch (error) {
        results.failed.push({
          employeeId,
          error: error.message
        });
      }
    }

    res.json({
      success: true,
      message: `Bulk IRP5 generation completed. Successful: ${results.successful.length}, Failed: ${results.failed.length}`,
      results
    });
  } catch (error) {
    console.error('Bulk IRP5 generation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

/**
 * Get quarterly reports
 */
const getQuarterlyReports = async (req, res) => {
  try {
    const { year = new Date().getFullYear(), quarter } = req.query;
    const companyId = req.user.company;
    
    const quarters = {
      '1': ['01', '02', '03'],
      '2': ['04', '05', '06'],
      '3': ['07', '08', '09'],
      '4': ['10', '11', '12']
    };

    let periods = [];
    if (quarter && quarters[quarter]) {
      periods = quarters[quarter].map(month => `${year}-${month}`);
    } else {
      // All periods in year
      for (let m = 1; m <= 12; m++) {
        periods.push(`${year}-${String(m).padStart(2, '0')}`);
      }
    }
    
    const filings = await Filing.find({
      company: companyId,
      period: { $in: periods },
      type: 'EMP201'
    }).sort({ period: 1 });

    const report = {
      year,
      quarter: quarter || 'all',
      totalFilings: filings.length,
      totalLiability: 0,
      totalPAYE: 0,
      totalUIF: 0,
      totalSDL: 0,
      totalGross: 0,
      filings: filings.map(f => ({
        period: f.period,
        status: f.status,
        liability: f.totals?.totalLiability || 0,
        paye: f.totals?.totalPAYE || 0,
        uif: (f.totals?.totalUIF || 0) + (f.totals?.totalEmployerUIF || 0),
        sdl: (f.totals?.totalSDL || 0) + (f.totals?.totalEmployerSDL || 0),
        gross: f.totals?.totalGross || 0,
        employees: f.totals?.totalEmployees || 0
      }))
    };

    report.totalLiability = report.filings.reduce((sum, f) => sum + f.liability, 0);
    report.totalPAYE = report.filings.reduce((sum, f) => sum + f.paye, 0);
    report.totalUIF = report.filings.reduce((sum, f) => sum + f.uif, 0);
    report.totalSDL = report.filings.reduce((sum, f) => sum + f.sdl, 0);
    report.totalGross = report.filings.reduce((sum, f) => sum + f.gross, 0);

    res.json({ 
      success: true,
      report 
    });
  } catch (error) {
    console.error('Error generating quarterly report:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: error.message 
    });
  }
};

/**
 * Download EMP201 as CSV
 */
const downloadEMP201 = async (req, res) => {
  try {
    const { period } = req.query;
    const companyId = req.user.company;

    if (!period) {
      return res.status(400).send('Missing period');
    }

    const filing = await Filing.findOne({
      company: companyId,
      period,
      type: 'EMP201'
    });

    if (!filing) {
      return res.status(404).send('EMP201 not found for this period');
    }

    // Generate CSV content
    const headers = ['Description', 'Amount (R)'];
    const rows = [
      ['Total Employees', filing.totals?.totalEmployees || 0],
      ['Total Gross Pay', (filing.totals?.totalGross || 0).toFixed(2)],
      ['Total PAYE', (filing.totals?.totalPAYE || 0).toFixed(2)],
      ['Total UIF (Employee)', (filing.totals?.totalUIF || 0).toFixed(2)],
      ['Total SDL (Employee)', (filing.totals?.totalSDL || 0).toFixed(2)],
      ['Total UIF (Employer)', (filing.totals?.totalEmployerUIF || 0).toFixed(2)],
      ['Total SDL (Employer)', (filing.totals?.totalEmployerSDL || 0).toFixed(2)],
      ['Total Net Pay', (filing.totals?.totalNet || 0).toFixed(2)],
      ['Total Liability', (filing.totals?.totalLiability || 0).toFixed(2)],
      ['Period', filing.period],
      ['Generated', new Date(filing.generatedAt).toLocaleDateString()],
      ['Status', filing.status]
    ];

    const csv = rows.map(row => row.join(',')).join('\n');
    const headerRow = headers.join(',') + '\n';
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=EMP201_${period}.csv`);
    res.send(headerRow + csv);
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).send('Failed to download EMP201');
  }
};

/**
 * Download IRP5 as CSV
 */
const downloadIRP5 = async (req, res) => {
  try {
    const { employeeId, taxYear } = req.query;
    const companyId = req.user.company;

    if (!employeeId || !taxYear) {
      return res.status(400).send('Missing employeeId or taxYear');
    }
    
    const filing = await Filing.findOne({
      employee: employeeId,
      taxYear,
      type: 'IRP5'
    }).populate('employee', 'personalDetails firstName lastName learnerName surname');

    if (!filing) {
      return res.status(404).send('IRP5 not found');
    }

    // Get employee name
    const emp = filing.employee || {};
    const employeeName = emp.firstName || emp.learnerName || '' + ' ' + emp.lastName || emp.surname || '';

    // Generate CSV
    const headers = ['Field', 'Value'];
    const rows = [
      ['Employee Name', employeeName.trim()],
      ['ID Number', filing.data?.employee?.idNumber || ''],
      ['Tax Number', filing.data?.employee?.taxNumber || ''],
      ['Tax Year', filing.taxYear],
      ['Gross Income', (filing.data?.annualTotals?.grossIncome || 0).toFixed(2)],
      ['Taxable Income', (filing.data?.annualTotals?.taxableIncome || 0).toFixed(2)],
      ['Total PAYE', (filing.data?.annualTotals?.paye || 0).toFixed(2)],
      ['Total UIF', (filing.data?.annualTotals?.uif || 0).toFixed(2)],
      ['Pension Contributions', (filing.data?.annualTotals?.pension || 0).toFixed(2)],
      ['Medical Contributions', (filing.data?.annualTotals?.medical || 0).toFixed(2)],
      ['Bonus', (filing.data?.annualTotals?.bonus || 0).toFixed(2)],
      ['Allowances', (filing.data?.annualTotals?.allowances || 0).toFixed(2)],
      ['Overtime', (filing.data?.annualTotals?.overtime || 0).toFixed(2)],
      ['Leave Payouts', (filing.data?.annualTotals?.leavePayouts || 0).toFixed(2)],
      ['Total Deductions', ((filing.data?.annualTotals?.paye || 0) + 
                           (filing.data?.annualTotals?.uif || 0)).toFixed(2)],
      ['Net Income', (filing.data?.annualTotals?.netIncome || 0).toFixed(2)],
      ['Employer Name', filing.data?.employer?.name || ''],
      ['Employer Tax Number', filing.data?.employer?.taxNumber || ''],
      ['Period', `${filing.data?.taxYear?.startDate?.split('T')[0] || ''} to ${filing.data?.taxYear?.endDate?.split('T')[0] || ''}`],
      ['Generated', new Date(filing.generatedAt).toLocaleDateString()],
      ['Status', filing.status]
    ];

    const csv = rows.map(row => row.join(',')).join('\n');
    const headerRow = headers.join(',') + '\n';
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=IRP5_${employeeId}_${taxYear}.csv`);
    res.send(headerRow + csv);
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).send('Failed to download IRP5');
  }
};

/**
 * Delete filing (admin only)
 */
const deleteFiling = async (req, res) => {
  try {
    const { id } = req.params;

    const filing = await Filing.findOne({
      _id: id,
      company: req.user.company
    });

    if (!filing) {
      return res.status(404).json({ 
        success: false,
        message: 'Filing not found' 
      });
    }

    await Filing.findByIdAndDelete(id);

    res.json({ 
      success: true,
      message: 'Filing deleted successfully',
      filingId: id 
    });
  } catch (error) {
    console.error('Error deleting filing:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to delete filing', 
      error: error.message 
    });
  }
};

/**
 * Error handling middleware
 */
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

// ==================== EXPORTS ====================

module.exports = {
  // Main functions
  getFilingPeriods,
  generateEMP201,
  generateIRP5,
  submitEMP201,
  getFilingHistory,
  getFilingById,
  downloadEMP201,
  downloadIRP5,
  deleteFiling,
  getSingleFiling,
  
  // Employee self-service
  getMyIRP5,
  getMyFilingHistory,
  
  // Bulk operations
  generateBulkIRP5,
  
  // Reports
  getQuarterlyReports,
  
  // Validation rules
  validateEMP201,
  validateIRP5,
  validateSubmitEMP201,
  
  // Utilities
  errorHandler,
  updateFilingStatus
};