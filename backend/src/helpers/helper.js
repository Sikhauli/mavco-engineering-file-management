const { COOKIE_MAX_AGE, USERS, ADMIN_PERMISSIONS } = require("../utils/constants");
const PayrollCalculator = require('../services/payrollCalculator');
const JWT = require("jsonwebtoken");
const Learner = require('../models/learner') 
const mongoose = require("mongoose");
const User = require("../models/user");
const xlsx = require("xlsx");

const sendCookie = (res, token, maxAge) => {
  const isDevelopment = process.env.NODE_ENV === "development";

  res.cookie("TAST", token, {
    httpOnly: true,
    secure: isDevelopment ? false : true,
    sameSite: "None", 
    partitioned: process.env.NODE_ENV === "production",  
    maxAge: maxAge || COOKIE_MAX_AGE,
    path: "/",
  });

};

const createToken = (user, userType) => {
  const payload = { _id: user._id, type: userType };

  return JWT.sign(payload, process.env.ACCESS_TOKEN, {
    expiresIn: "1h", //removing that, means the token does not expire
  });
};

const routeErrors = (res, error, msg) => {

  if (res.headersSent) return;

  if (error?.code === 11000) {
    return res.status(400).send("Dublicates of unique values.");
  } else if (error?.message) {
    return res.status(401).send(error.message);
  } else {
    return res.status(401).send(msg);
  }
};

const isValidDocument = async (res, ids) => {
  for (const id in ids) {
    //check if the document exists in the collection
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(406).send(`${id} does not exist.`);
  }
};

const documentExists = async (res, itemId, document) => {
  try {
    //check if the document exists in the collection
    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(406).send(`${itemId} does not exist.`);
    }

    if (document) {
      const exists = await document.findOne({ _id: itemId });
      if (!exists) {
        return res.status(406).send(`${itemId} does not exist`);
      }
      return await exists; //return the document
    }
  } catch (error) {
    routeErrors(res, error, "Unable to find the information in our system.");
  }
};

const getLoggedinUser = async (req, res) => {
  const { TAST } = req.cookies;

  if (!TAST) return res.status(401).send("Session expired!");

  //verify token
  JWT.verify(TAST, process.env.ACCESS_TOKEN, (err, decoded) => {
    if (err) {
      return res.status(402).send("Access Denied!");
    }

    if (
      decoded.type !== USERS.ADMIN &&
      decoded.type !== USERS.DRIVER &&
      decoded.type !== USERS.MANAGER &&
      decoded.type !== USERS.MANAGER
    )
      return res.status(403).send("Access denied.");

    req.user = decoded;
  });

  const user = await User.findById(req.user?._id);
  if (!user) return res.status(402).send("Access Denied!");

  return user;
};

const isSuperAdmin = async (req, res) => {
  const { TAST } = req.cookies;

  if (!TAST) return res.status(401).send("Session expired!");

  //verify token
  JWT.verify(TAST, process.env.ACCESS_TOKEN, (err, decoded) => {
    if (err) {
      return res.status(402).send("Access Denied!");
    }

    if (
      decoded.type !== USERS.ADMIN &&
      decoded.type !== USERS.DRIVER &&
      decoded.type !== USERS.MANAGER &&
      decoded.type !== USERS.MANAGER
    )
      return res.status(403).send("Access denied.");

    req.user = decoded;
  });

  const user = await User.findById(req.user?._id);
  if (!user) return res.status(402).send("Access Denied!");

  return user?.permission === ADMIN_PERMISSIONS.FULL_ACCESS;
};

const generateRandomColor = () => {
  const randomColor = Math.floor(Math.random() * 16777215).toString(16);
  return `#${randomColor.padStart(6, '0')}`; 
};

const parseExcelAndSave = async (buffer, editorId) => {
  try {
    const workbook = xlsx.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];

    // Get raw data (header is row 2 in Excel = rawData[1])
    const rawData = xlsx.utils.sheet_to_json(sheet, { header: 1, defval: null });

    const columnIndexMapping = {
      0: 'ofoCode',     
      1: 'tradeDescription',   
      2: 'sspNeeds',         
      3: 'learnerName',      
      4: 'otherNames',       
      5: 'surname',       
      // Column G (Learner Permanently Employed?) - SKIPPED
      7: 'idNumber',        
      8: 'passportNumber',   
      9: 'dateOfBirth',      
      10: 'citizenship',    
      11: 'race',         
      12: 'gender',     
      13: 'pwd',          
      14: 'municipality',          
      15: 'seta',                  
      16: 'knowledgeProvider',       
      17: 'knowledgeAccreditation',   
      18: 'practicalProvider',      
      19: 'practicalAccreditation',   
      20: 'leadEmployer',             
      21: 'employerApprovalNumber',    
      22: 'agreementRegistrationDate',
      23: 'agreementCancelationDate', 
      24: 'cancelationReason',        
      25: 'agreementCompletionDate',   
      26: 'tradeTestStages',         
      27: 'tradeTestDate',       
      28: 'notYetCompetentReason',    
      29: 'tradeTestCentre',          
      30: 'tradeTestAccreditation',   
      31: 'assessorName',           
      32: 'assessorSurname',          
      33: 'assessorID',               
      34: 'moderatorName',            
      35: 'moderatorSurname',        
      36: 'moderatorID',              
      37: 'competentDate',         
      38: 'certificationDate',     
      39: 'certificationNumber'     
    };

    // Process data (starts after header row)
    const learners = [];
    for (let i = 2; i < rawData.length; i++) {
      const row = rawData[i];
      if (!row || row.length === 0) continue;

      const learner = { editor: editorId };

      for (const [index, field] of Object.entries(columnIndexMapping)) {
        const colIndex = parseInt(index);
        const value = row[colIndex];

        if (value === null || value === undefined || value === '') continue;

        if (field === 'idNumber') {
          const idStr = String(value).padStart(13, '0').trim();
          if (!/^\d{13}$/.test(idStr)) {
            console.warn(`Invalid ID in row ${i+2}: ${idStr}`);
            continue;
          }
          
          learner[field] = idStr;
        }
        else if (field === 'gender') {
          const normalized = String(value).toUpperCase().trim();
          learner[field] = ['MALE', 'FEMALE'].includes(normalized) ? normalized : 'OTHER';
        }
        else if (field.match(/date|Date/i)) {
          let dateValue;
          
          if (typeof value === 'object' && value.D !== undefined) {
            dateValue = new Date(value.y, value.m - 1, value.d);
          } 
          else if (typeof value === 'number') {
            dateValue = xlsx.SSF.parse_date_code(value);
          } 
          else {
            dateValue = new Date(value);
          }

          if (dateValue instanceof Date && !isNaN(dateValue.getTime())) {
            learner[field] = new Date(dateValue.toISOString());
          } else {
            console.warn(`Invalid date in row ${i+2}, field ${field}: ${value}`);
            learner[field] = undefined;
          }
        }
        else {
          learner[field] = String(value).trim();
        }
      }

      if (learner.learnerName && learner.surname && learner.idNumber) {
        learners.push(learner);
      }
    }

    // Insert to DB
    if (learners.length > 0) {
      await Learner.insertMany(learners);
    }

    return { 
      success: true,
      processed: learners.length,
      skipped: rawData.length - 2 - learners.length 
    };

  } catch (error) {
    console.error('Excel processing failed:', error);
    throw error;
  }
};

// Helper function to format date
const formatDate = async (dateString) => {
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString(undefined, options);
}

// Helper function to generate pay roll
const generatePayrollExcel = async (payrollData, company) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Monthly Breakdown');

  // Add headers like in your Excel
  worksheet.mergeCells('A1:AE1');
  worksheet.getCell('A1').value = `${company.name} STAFF MONTHLY SALARIES`;
  
  // Add UIF and SARS numbers
  worksheet.mergeCells('Q1:V1');
  worksheet.getCell('Q1').value = `UIF NUMBER ${company.uifNumber}`;
  
  worksheet.mergeCells('AA1:AE1');
  worksheet.getCell('AA1').value = `SARS NO. ${company.sarsNumber}`;

  // Add column headers
  const headers = [
    '', 'SURNAME', 'NAMES', 'ID', 'PROGRAMME', 'Email', 'CELL NUMBER', 
    'Comment', 'MAX PAYABLE', 'Normal Pay', 'Overtime Saturday', 
    'Overtime Sunday', 'Gross', 'Relocation Allowance (Non-taxable)', 
    'Rate Per Hour/Day', 'Hour Worked', 'UIF', 'UIF Employer Contribution', 
    'SDL Employer Contribution', 'TAX', 'Total Payable', 'Loans', 
    'Extra/Bonus', 'Net Pay', 'Running Balance', 'Loan Balance', 'BANK', 
    'ACCOUNT NUMBER', 'BRANCH CODE', 'Comment', 'Per Annum'
  ];
  
  worksheet.addRow(headers);

  // Add employee data
  payrollData.forEach(employee => {
    worksheet.addRow([
      '', // empty first column
      employee.surname,
      employee.names,
      employee.idNumber,
      employee.programme,
      employee.email,
      employee.cellNumber,
      employee.comment,
      `=SUM(J${row}:L${row})`, // MAX PAYABLE
      employee.normalPay,
      employee.overtimeSaturday || '',
      employee.overtimeSunday || '',
      `=SUM(J${row},K${row},L${row})`, // Gross
      employee.relocationAllowance || 0,
      '', // Rate per hour
      '', // Hours worked
      `=M${row}*0.01`, // UIF
      `=M${row}*0.01`, // UIF Employer
      `=M${row}*0.01`, // SDL
      employee.paye || '',
      '', // Total payable
      employee.loans || '',
      employee.bonus || '',
      `=M${row}-Q${row}-T${row}-V${row}+W${row}`, // Net pay
      '', // Running balance
      employee.loanBalance || '',
      employee.bankName,
      employee.accountNumber,
      employee.branchCode,
      employee.comment || '',
      `=I${row}*12` // Per annum
    ]);
  });

  // Add totals row
  worksheet.addRow([
    '', '', '', '', '', '', '', '',
    `=SUM(I4:I${payrollData.length + 3})`,
    `=SUM(J4:J${payrollData.length + 3})`,
    `=SUM(K4:K${payrollData.length + 3})`,
    `=SUM(L4:L${payrollData.length + 3})`,
    `=SUM(M4:M${payrollData.length + 3})`,
    '', '', '',
    `=SUM(Q4:Q${payrollData.length + 3})`,
    `=SUM(R4:R${payrollData.length + 3})`,
    `=SUM(S4:S${payrollData.length + 3})`,
    `=SUM(T4:T${payrollData.length + 3})`,
    `=T${payrollData.length + 4}+S${payrollData.length + 4}+R${payrollData.length + 4}+Q${payrollData.length + 4}`,
    `=SUM(V4:V${payrollData.length + 3})`,
    '',
    `=SUM(X4:X${payrollData.length + 3})`,
    `=SUM(Y4:Y${payrollData.length + 3})`,
    `=SUM(Z4:Z${payrollData.length + 3})`,
    '', '', '', ''
  ]);

  // Generate buffer and return
  const buffer = await workbook.xlsx.writeBuffer();
  return buffer;
};

// Helper function to calculate next payment date
function calculateNextPaymentDate(paymentDay) {
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  
  // Get the payment date for current month
  const paymentDate = new Date(currentYear, currentMonth, parseInt(paymentDay));
  
  // If payment date has passed this month, use next month
  if (today > paymentDate) {
    return new Date(currentYear, currentMonth + 1, parseInt(paymentDay));
  }
  
  return paymentDate;
}

// Helper function to calculate the totals
async function calculatePayrollTotals() {
  try {
    // Fetch all employees (you could add a filter to restrict this, e.g., only "EMPLOYEE" type)
    const employees = await User.find();

    let totalBaseSalary = 0;
    let totalOvertimeHours = 0;
    let totalHealthInsuranceDeductions = 0;
    let totalRetirementFundDeductions = 0;

    // Loop through all employees and accumulate the totals
    employees.forEach((employee) => {
      // Add the base salary
      totalBaseSalary += employee.salary.baseSalary || 0;
      
      // Add the overtime hours (assuming the "overtime" field is in hours)
      totalOvertimeHours += employee.salary.overtime || 0;
      
      // Add health insurance and retirement fund deductions
      totalHealthInsuranceDeductions += employee.salary.deductions.healthInsurance || 0;
      totalRetirementFundDeductions += employee.salary.deductions.retirementFund || 0;
    });

    // Calculate total deductions
    const totalDeductions = totalHealthInsuranceDeductions + totalRetirementFundDeductions;

    return {
      totalBaseSalary,
      totalOvertimeHours,
      totalDeductions,
    };
  } catch (error) {
    console.error("Error calculating payroll totals:", error);
    throw error; 
  }
}

// Helper function to re-calculate User Salary 
const recalculateUserSalary = async (user, companySettings) => {
  try {
    if (!user.salary) return user;
    
    const oldSalary = user.salary;
    const baseSalary = parseFloat(oldSalary.baseSalary || 0);
    const bonus = parseFloat(oldSalary.bonus || 0);
    const overtime = parseFloat(oldSalary.overtime || 0);
    const grossSalary = baseSalary + bonus + overtime;

    const payrollCalculation = PayrollCalculator.calculatePayroll(
      grossSalary,
      companySettings,
      oldSalary.payrollCalculation
    );

    user.salary = {
      ...oldSalary,
      deductions: payrollCalculation.deductions,
      netSalary: payrollCalculation.netSalary,
      payrollCalculation
    };

    if (payrollCalculation.requiresRecalculation) {
      user.requiresPayrollReview = true;
    }

    return user;
  } catch (error) {
    console.error(`Error recalculating salary for user ${user._id}:`, error);
    return user;
  }
};

module.exports = {
  getLoggedinUser,
  isSuperAdmin,
  sendCookie,
  createToken,
  routeErrors,
  isValidDocument,
  documentExists,
  generateRandomColor,
  parseExcelAndSave,
  formatDate,
  generatePayrollExcel,
  calculateNextPaymentDate,
  calculatePayrollTotals,
  recalculateUserSalary
};
