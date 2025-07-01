const { COOKIE_MAX_AGE, USERS, ADMIN_PERMISSIONS } = require("../utils/constants");
const PayrollCalculator = require('../services/payrollCalculator');
const JWT = require("jsonwebtoken");
const Learner = require('../models/learner') 
const Company = require('../models/Company')
const mongoose = require("mongoose");
const User = require("../models/user");
const xlsx = require("xlsx");
const ExcelJS = require('exceljs');
const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');
const fontkit = require('@pdf-lib/fontkit');
const fs = require('fs');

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
  // 1. Create a fresh workbook
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Mavco Payroll System';
  workbook.created = new Date();
  
  // 2. Create worksheet
  const worksheet = workbook.addWorksheet('Monthly Breakdown', {
    properties: { tabColor: { argb: 'FF4F81BD' } },
    pageSetup: { 
      fitToPage: true,
      margins: {
        left: 0.7, right: 0.7,
        top: 0.75, bottom: 0.75,
        header: 0.3, footer: 0.3
      }
    }
  });

  // 3. Title row - Enhanced with Payroll Month/Year
  const titleRow = worksheet.addRow([]);
  titleRow.height = 30;
  
  const titleCell = worksheet.getCell('A1');
  titleCell.value = `MAVCO ENGINEERING\nPAYROLL - MAY 2025`;
  titleCell.font = { 
    bold: true, 
    size: 16,
    color: { argb: 'FF000080' } // Dark blue
  };
  titleCell.alignment = { 
    horizontal: 'center',
    vertical: 'middle',
    wrapText: true
  };
  
  // Merge title cells across the sheet
  worksheet.mergeCells('A1:AE1');
  
  // Add border and fill to title
  for (let col = 1; col <= 31; col++) {
    const cell = worksheet.getCell(1, col);
    cell.border = {
      top: { style: 'medium', color: { argb: 'FF000080' } },
      bottom: { style: 'medium', color: { argb: 'FF000080' } },
      left: { style: 'thin' },
      right: { style: 'thin' }
    };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE6E6FF' } // Light blue
    };
  }

  // 4. Add company info row
  const infoRow = worksheet.addRow([]);
  infoRow.height = 20;
  
  const uifCell = worksheet.getCell('Q2');
  uifCell.value = `UIF NUMBER: ${company.taxSettings.uifNumber || '2519076/9'}`;
  uifCell.font = { bold: true, size: 10 };
  uifCell.alignment = { horizontal: 'right' };
  worksheet.mergeCells('Q2:T2');
  
  const sarsCell = worksheet.getCell('AA2');
  sarsCell.value = `SARS PAYE NO: ${company.taxSettings.sarsNumber || 'U790798526'}`;
  sarsCell.font = { bold: true, size: 10 };
  sarsCell.alignment = { horizontal: 'right' };
  worksheet.mergeCells('AA2:AD2');

  // 5. Add column headers with improved styling
  const headers = [
    '', 'SURNAME', 'NAMES', 'ID NUMBER', 'PROGRAMME/DEPARTMENT', 'Email', 'CELL NUMBER', 
    'Comment', 'MAX PAYABLE', 'Normal Pay', 'Overtime (Sat)', 
    'Overtime (Sun)', 'Gross Pay', 'Relocation Allowance', 
    'Rate Per Hour', 'Hours Worked', 'UIF', 'UIF (Employer)', 
    'SDL (Employer)', 'PAYE', 'Total Payable', 'Loans', 
    'Bonus/Extra', 'Net Pay', 'Running Balance', 'Loan Balance', 'BANK', 
    'ACCOUNT NUMBER', 'BRANCH CODE', 'Comment', 'Annual Salary'
  ];

  const headerRow = worksheet.addRow(headers);
  headerRow.height = 25;
  headerRow.font = { 
    bold: true,
    color: { argb: 'FFFFFFFF' }, // White text
    size: 10
  };
  
  headerRow.eachCell(cell => {
    cell.border = {
      top: { style: 'thin', color: { argb: 'FF000000' } },
      left: { style: 'thin', color: { argb: 'FF000000' } },
      bottom: { style: 'thin', color: { argb: 'FF000000' } },
      right: { style: 'thin', color: { argb: 'FF000000' } }
    };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0070C0' } // Blue background
    };
    cell.alignment = { 
      vertical: 'middle',
      wrapText: true 
    };
  });

  // 6. Add employee data with proper mapping and formatting
  let currentRow = 4; // Start after headers
  payrollData.forEach(employee => {
    const row = worksheet.addRow([
      currentRow - 3, // Row number
      employee.lastName || '',
      employee.firstName || '',
      employee.identityNumber || '',
      employee.department || '',
      employee.email || '',
      employee.phoneNumber || '',
      employee.comment || '',
      { formula: `SUM(J${currentRow}:L${currentRow})` }, // MAX PAYABLE
      employee.salary?.baseSalary || 0,
      employee.salary?.overtime || 0,
      0, // Overtime Sunday (default to 0)
      { formula: `SUM(J${currentRow}:L${currentRow})` }, // Gross
      employee.salary?.deductions?.relocationAllowance || 0,
      '', // Rate per hour
      '', // Hours worked
      { formula: `M${currentRow}*0.01` }, // UIF
      { formula: `M${currentRow}*0.01` }, // UIF Employer
      { formula: `M${currentRow}*0.01` }, // SDL
      employee.taxInformation?.monthlyTax || 0,
      '', // Total payable
      employee.salary?.deductions?.loans || 0,
      employee.salary?.bonus || 0,
      { formula: `M${currentRow}+N${currentRow}-Q${currentRow}-T${currentRow}-V${currentRow}+W${currentRow}` }, // Net pay
      '', // Running balance
      employee.salary?.deductions?.loanBalance || 0,
      employee.bankingDetails?.bankName || '',
      employee.bankingDetails?.bankAccountNumber || '',
      employee.bankingDetails?.branchCode || '',
      employee.comment || '',
      { formula: `I${currentRow}*12` } // Annual salary
    ]);

    // Format data rows
    row.eachCell((cell, colNumber) => {
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
      
      // Format numeric columns
      if ([9,10,11,12,13,16,17,18,19,20,21,22,23,24,25,26,30].includes(colNumber)) {
        cell.numFmt = '#,##0.00';
      }
      
      // Alternate row coloring
      if (currentRow % 2 === 0) {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF2F2F2' } // Light gray
        };
      }
    });

    currentRow++;
  });

  // 7. Add totals row with improved styling
  const totalsRow = worksheet.addRow([
    '', '', '', '', '', '', '', '',
    { formula: `SUM(I4:I${currentRow - 1})` },
    { formula: `SUM(J4:J${currentRow - 1})` },
    { formula: `SUM(K4:K${currentRow - 1})` },
    { formula: `SUM(L4:L${currentRow - 1})` },
    { formula: `SUM(M4:M${currentRow - 1})` },
    { formula: `SUM(N4:N${currentRow - 1})` },
    '', '',
    { formula: `SUM(Q4:Q${currentRow - 1})` },
    { formula: `SUM(R4:R${currentRow - 1})` },
    { formula: `SUM(S4:S${currentRow - 1})` },
    { formula: `SUM(T4:T${currentRow - 1})` },
    { formula: `SUM(T${currentRow}+S${currentRow}+R${currentRow}+Q${currentRow})` },
    { formula: `SUM(V4:V${currentRow - 1})` },
    '',
    { formula: `SUM(X4:X${currentRow - 1})` },
    { formula: `SUM(Y4:Y${currentRow - 1})` },
    { formula: `SUM(Z4:Z${currentRow - 1})` },
    '', '', '', '', ''
  ]);

  totalsRow.height = 25;
  totalsRow.font = { 
    bold: true,
    color: { argb: 'FF000000' }
  };
  totalsRow.eachCell(cell => {
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFC6E0B4' } // Light green
    };
    cell.border = {
      top: { style: 'medium' },
      bottom: { style: 'medium' },
      left: { style: 'thin' },
      right: { style: 'thin' }
    };
    if (cell.value && typeof cell.value === 'object' && cell.value.formula) {
      cell.numFmt = '#,##0.00';
    }
  });

  // 8. Set column widths and formatting
  worksheet.columns = [
    { width: 5 }, { width: 15 }, { width: 20 }, { width: 18 }, { width: 22 },
    { width: 25 }, { width: 15 }, { width: 20 }, { width: 12 }, { width: 12 },
    { width: 12 }, { width: 12 }, { width: 12 }, { width: 15 }, { width: 12 },
    { width: 12 }, { width: 10 }, { width: 12 }, { width: 12 }, { width: 12 },
    { width: 12 }, { width: 10 }, { width: 12 }, { width: 12 }, { width: 15 },
    { width: 15 }, { width: 15 }, { width: 20 }, { width: 15 }, { width: 15 },
    { width: 15 }
  ];

  // 9. Freeze header rows
  worksheet.views = [
    { state: 'frozen', ySplit: 3 } // Freeze first 3 rows
  ];

  // 10. Generate buffer
  return await workbook.xlsx.writeBuffer();
};

// Function to generate individual employee payslip
// async function generateEmployeePdfPayslip(employee, company) {
//   // Create PDF document
//   const pdfDoc = await PDFDocument.create();
  
//   // Use built-in PDF fonts
//   const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
//   const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  
//   // Add page (A4 size: 595 x 842 points)
//   const page = pdfDoc.addPage([595, 842]);

//   // Color palette
//   const primaryColor = rgb(0.2, 0.4, 0.6); // Navy blue
//   const accentColor = rgb(0.9, 0.3, 0.2);  // Coral red
//   const lightBg = rgb(0.96, 0.96, 0.98);   // Light gray
//   const darkText = rgb(0.2, 0.2, 0.2);     // Dark gray
//   const white = rgb(1, 1, 1);              // White

//   // ===== HEADER SECTION =====
//   // Company header background
//   page.drawRectangle({
//     x: 0,
//     y: 770,
//     width: 595,
//     height: 72,
//     color: primaryColor,
//   });

//   // Company name
//   page.drawText(company.name.toUpperCase(), {
//     x: 50,
//     y: 790,
//     size: 20,
//     font: boldFont,
//     color: white,
//   });

//   // Payslip title
//   page.drawText('PAYSLIP', {
//     x: 50,
//     y: 765,
//     size: 14,
//     font: boldFont,
//     color: white,
//   });

//   // Pay period info
//   const currentDate = new Date();
//   page.drawText(`Pay Period: ${currentDate.toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' })}`, {
//     x: 400,
//     y: 790,
//     size: 10,
//     font: regularFont,
//     color: white,
//   });

//   page.drawText(`Issued: ${currentDate.toLocaleDateString('en-ZA')}`, {
//     x: 400,
//     y: 775,
//     size: 10,
//     font: regularFont,
//     color: white,
//   });

//   // ===== EMPLOYEE INFO SECTION =====
//   // Background box
//   page.drawRectangle({
//     x: 40,
//     y: 700,
//     width: 515,
//     height: 80,
//     color: lightBg,
//     borderColor: primaryColor,
//     borderWidth: 1,
//   });

//   // Section title
//   page.drawText('EMPLOYEE INFORMATION', {
//     x: 50,
//     y: 760,
//     size: 12,
//     font: boldFont,
//     color: primaryColor,
//   });

//   // Employee details
//   const employeeInfo = [
//     { label: 'Name:', value: `${employee.firstName || ''} ${employee.lastName || ''}`.trim() || 'N/A' },
//     { label: 'Employee ID:', value: employee.employeeNumber || 'N/A' },
//     { label: 'Department:', value: employee.department || 'N/A' },
//     { label: 'Position:', value: employee.position || 'N/A' },
//   ];
  

//   employeeInfo.forEach((info, index) => {
//     const yPos = 730 - (index * 20);
//     page.drawText(info.label, {
//       x: 50,
//       y: yPos,
//       size: 11,
//       font: boldFont,
//       color: darkText,
//     });
//     page.drawText(info.value, {
//       x: 150,
//       y: yPos,
//       size: 11,
//       font: regularFont,
//       color: darkText,
//     });
//   });

//   // ===== EARNINGS SECTION =====
//   // Background box
//   page.drawRectangle({
//     x: 40,
//     y: 520,
//     width: 515,
//     height: 160,
//     color: lightBg,
//     borderColor: primaryColor,
//     borderWidth: 1,
//   });

//   // Section title
//   page.drawText('EARNINGS', {
//     x: 50,
//     y: 660,
//     size: 12,
//     font: boldFont,
//     color: primaryColor,
//   });

//   // Earnings table
//   const earnings = [
//     { description: 'Basic Salary', amount: employee.salary?.baseSalary || 0 },
//     { description: 'Overtime Pay', amount: employee.salary?.overtime || 0 },
//     { description: 'Bonus', amount: employee.salary?.bonus || 0 },
//     { description: 'Allowances', amount: employee.salary?.allowances || 0 },
//   ];

//   let yPos = 640;
//   earnings.forEach((item) => {
//     page.drawText(item.description, {
//       x: 50,
//       y: yPos,
//       size: 10,
//       font: regularFont,
//       color: darkText,
//     });

//     page.drawText(formatCurrency(item.amount), {
//       x: 450,
//       y: yPos,
//       size: 10,
//       font: regularFont,
//       color: darkText,
//     });

//     yPos -= 20;
//   });

//   // Total Earnings
//   const totalEarnings = earnings.reduce((sum, item) => sum + item.amount, 0);
//   page.drawLine({
//     start: { x: 50, y: yPos + 5 },
//     end: { x: 545, y: yPos + 5 },
//     thickness: 0.5,
//     color: darkText,
//   });

//   page.drawText('Total Earnings', {
//     x: 50,
//     y: yPos - 15,
//     size: 10,
//     font: boldFont,
//     color: darkText,
//   });

//   page.drawText(formatCurrency(totalEarnings), {
//     x: 450,
//     y: yPos - 15,
//     size: 10,
//     font: boldFont,
//     color: darkText,
//   });

//   // ===== DEDUCTIONS SECTION =====
//   // Background box
//   page.drawRectangle({
//     x: 40,
//     y: 320,
//     width: 515,
//     height: 160,
//     color: lightBg,
//     borderColor: primaryColor,
//     borderWidth: 1,
//   });

//   // Section title
//   page.drawText('DEDUCTIONS', {
//     x: 50,
//     y: 460,
//     size: 12,
//     font: boldFont,
//     color: primaryColor,
//   });

//   // Deductions table
//   const deductions = [
//     { description: 'PAYE Tax', amount: employee.taxInformation?.monthlyTax || 0 },
//     { description: 'UIF Contribution', amount: employee.salary?.deductions?.uif || 0 },
//     { description: 'Medical Aid', amount: employee.salary?.deductions?.medicalAid || 0 },
//     { description: 'Pension Fund', amount: employee.salary?.deductions?.retirementFund || 0 },
//   ];

//   yPos = 440;
//   deductions.forEach((item) => {
//     page.drawText(item.description, {
//       x: 50,
//       y: yPos,
//       size: 10,
//       font: regularFont,
//       color: darkText,
//     });

//     page.drawText(formatCurrency(item.amount), {
//       x: 450,
//       y: yPos,
//       size: 10,
//       font: regularFont,
//       color: darkText,
//     });

//     yPos -= 20;
//   });

//   // Total Deductions
//   const totalDeductions = deductions.reduce((sum, item) => sum + item.amount, 0);
//   page.drawLine({
//     start: { x: 50, y: yPos + 5 },
//     end: { x: 545, y: yPos + 5 },
//     thickness: 0.5,
//     color: darkText,
//   });

//   page.drawText('Total Deductions', {
//     x: 50,
//     y: yPos - 15,
//     size: 10,
//     font: boldFont,
//     color: darkText,
//   });

//   page.drawText(formatCurrency(totalDeductions), {
//     x: 450,
//     y: yPos - 15,
//     size: 10,
//     font: boldFont,
//     color: darkText,
//   });

//   // ===== NET PAY SECTION =====
//   const netPay = totalEarnings - totalDeductions;
//   page.drawRectangle({
//     x: 40,
//     y: 220,
//     width: 515,
//     height: 60,
//     color: primaryColor,
//   });

//   page.drawText('NET PAY', {
//     x: 50,
//     y: 250,
//     size: 12,
//     font: boldFont,
//     color: white,
//   });

//   page.drawText(formatCurrency(netPay), {
//     x: 450,
//     y: 250,
//     size: 12,
//     font: boldFont,
//     color: white,
//   });

//   // ===== FOOTER SECTION =====
//   page.drawText('This is a computer generated payslip. No signature required.', {
//     x: 50,
//     y: 180,
//     size: 8,
//     font: regularFont,
//     color: darkText,
//   });

//   page.drawText(`For queries, contact ${company.payrollEmail || 'payroll@company.com'}`, {
//     x: 50,
//     y: 165,
//     size: 8,
//     font: regularFont,
//     color: darkText,
//   });

//   // Save PDF
//   return await pdfDoc.save();
// }


async function generateEmployeePdfPayslip(employee, company) {
  const pdfDoc = await PDFDocument.create();

  const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const page = pdfDoc.addPage([595, 842]);

  const primaryColor = rgb(0.2, 0.4, 0.6); // Navy blue
  const lightBg = rgb(0.96, 0.96, 0.98);   // Light gray
  const darkText = rgb(0.2, 0.2, 0.2);     // Dark gray
  const white = rgb(1, 1, 1);              // White

  // ===== HEADER SECTION =====
  const pageWidth = 595;
  const headerHeight = 85;
  const headerTopY = 770;

  page.drawRectangle({
    x: 0,
    y: headerTopY,
    width: pageWidth,
    height: headerHeight,
    color: primaryColor,
  });

  page.drawText(company.name.toUpperCase(), {
    x: 50,
    y: 800,
    size: 20,
    font: boldFont,
    color: white,
  });

  page.drawText('PAYSLIP', {
    x: 50,
    y: 780,
    size: 14,
    font: boldFont,
    color: white,
  });

  const currentDate = new Date();
  page.drawText(`Pay Period: ${currentDate.toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' })}`, {
    x: 450,
    y: 800,
    size: 10,
    font: regularFont,
    color: white,
  });

  page.drawText(`Issued: ${currentDate.toLocaleDateString('en-ZA')}`, {
    x: 450,
    y: 780,
    size: 10,
    font: regularFont,
    color: white,
  });

  // ===== EMPLOYEE INFORMATION SECTION =====
  const empInfoTopY = 750;
  const empInfoBoxHeight = 100;

  page.drawText('EMPLOYEE INFORMATION', {
    x: 50,
    y: empInfoTopY,
    size: 12,
    font: boldFont,
    color: primaryColor,
  });

  page.drawRectangle({
    x: 40,
    y: empInfoTopY - empInfoBoxHeight - 10,
    width: 515,
    height: empInfoBoxHeight,
    color: lightBg,
    borderColor: primaryColor,
    borderWidth: 1,
  });

  const employeeInfo = [
    { label: 'Name:', value: `${employee.firstName || ''} ${employee.lastName || ''}`.trim() || 'N/A' },
    { label: 'Employee ID:', value: employee.employeeNumber || 'N/A' },
    { label: 'Department:', value: employee.department || 'N/A' },
    { label: 'Position:', value: employee.position || 'N/A' },
  ];

  let yPos = empInfoTopY - 35;
  const lineHeight = 20;

  employeeInfo.forEach((info, i) => {
    page.drawText(info.label, {
      x: 50,
      y: yPos - i * lineHeight,
      size: 11,
      font: boldFont,
      color: darkText,
    });
    page.drawText(info.value, {
      x: 150,
      y: yPos - i * lineHeight,
      size: 11,
      font: regularFont,
      color: darkText,
    });
  });

  // ===== EARNINGS SECTION =====
  const earningsTopY = empInfoTopY - empInfoBoxHeight - 40;
  page.drawText('EARNINGS', {
    x: 50,
    y: earningsTopY,
    size: 12,
    font: boldFont,
    color: primaryColor,
  });

  const earningsBoxY = earningsTopY - 20 - 140;
  page.drawRectangle({
    x: 40,
    y: earningsBoxY,
    width: 515,
    height: 140,
    color: lightBg,
    borderColor: primaryColor,
    borderWidth: 1,
  });

  const earnings = [
    { description: 'Basic Salary', amount: employee.salary?.baseSalary || 0 },
    { description: 'Overtime Pay', amount: employee.salary?.overtime || 0 },
    { description: 'Bonus', amount: employee.salary?.bonus || 0 },
    { description: 'Allowances', amount: employee.salary?.allowances || 0 },
  ];

  yPos = earningsBoxY + 120;
  earnings.forEach((item) => {
    page.drawText(item.description, {
      x: 50,
      y: yPos,
      size: 10,
      font: regularFont,
      color: darkText,
    });
    page.drawText(formatCurrency(item.amount), {
      x: 450,
      y: yPos,
      size: 10,
      font: regularFont,
      color: darkText,
    });
    yPos -= 20;
  });

  const totalEarnings = earnings.reduce((sum, item) => sum + item.amount, 0);
  page.drawLine({ start: { x: 50, y: yPos + 5 }, end: { x: 545, y: yPos + 5 }, thickness: 0.5, color: darkText });

  page.drawText('Total Earnings', { x: 50, y: yPos - 15, size: 10, font: boldFont, color: darkText });
  page.drawText(formatCurrency(totalEarnings), { x: 450, y: yPos - 15, size: 10, font: boldFont, color: darkText });

  // ===== DEDUCTIONS SECTION =====
  const deductionsTopY = earningsBoxY - 40;
  page.drawText('DEDUCTIONS', {
    x: 50,
    y: deductionsTopY,
    size: 12,
    font: boldFont,
    color: primaryColor,
  });

  const deductionsBoxY = deductionsTopY - 20 - 140;
  page.drawRectangle({
    x: 40,
    y: deductionsBoxY,
    width: 515,
    height: 140,
    color: lightBg,
    borderColor: primaryColor,
    borderWidth: 1,
  });

  const deductions = [
    { description: 'PAYE Tax', amount: employee.taxInformation?.monthlyTax || 0 },
    { description: 'UIF Contribution', amount: employee.salary?.deductions?.uif || 0 },
    { description: 'Medical Aid', amount: employee.salary?.deductions?.medicalAid || 0 },
    { description: 'Pension Fund', amount: employee.salary?.deductions?.retirementFund || 0 },
  ];

  yPos = deductionsBoxY + 120;
  deductions.forEach((item) => {
    page.drawText(item.description, {
      x: 50,
      y: yPos,
      size: 10,
      font: regularFont,
      color: darkText,
    });
    page.drawText(formatCurrency(item.amount), {
      x: 450,
      y: yPos,
      size: 10,
      font: regularFont,
      color: darkText,
    });
    yPos -= 20;
  });

  const totalDeductions = deductions.reduce((sum, item) => sum + item.amount, 0);
  page.drawLine({ start: { x: 50, y: yPos + 5 }, end: { x: 545, y: yPos + 5 }, thickness: 0.5, color: darkText });

  page.drawText('Total Deductions', { x: 50, y: yPos - 15, size: 10, font: boldFont, color: darkText });
  page.drawText(formatCurrency(totalDeductions), { x: 450, y: yPos - 15, size: 10, font: boldFont, color: darkText });

  // ===== NET PAY SECTION =====
  const netPay = totalEarnings - totalDeductions;
  const netPayY = deductionsBoxY - 80;

  page.drawRectangle({
    x: 40,
    y: netPayY,
    width: 515,
    height: 60,
    color: primaryColor,
  });

  page.drawText('NET PAY', {
    x: 50,
    y: netPayY + 25,
    size: 12,
    font: boldFont,
    color: white,
  });

  page.drawText(formatCurrency(netPay), {
    x: 450,
    y: netPayY + 25,
    size: 12,
    font: boldFont,
    color: white,
  });

  // ===== FOOTER =====
  page.drawText('This is a computer generated payslip. No signature required.', {
    x: 50,
    y: netPayY - 20,
    size: 8,
    font: regularFont,
    color: darkText,
  });

  page.drawText(`For queries, contact ${company.payrollEmail || 'payroll@company.com'}`, {
    x: 50,
    y: netPayY - 35,
    size: 8,
    font: regularFont,
    color: darkText,
  });

  return await pdfDoc.save();
}

// Helper to format currency
function formatCurrency(value) {
  return new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR' }).format(value);
}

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
    const company = await Company.findOne(); // Assuming you need company tax rates

    let totalBaseSalary = 0;
    let totalOvertimeHours = 0;
    let totalOvertimePay = 0;
    let totalHealthInsuranceDeductions = 0;
    let totalRetirementFundDeductions = 0;
    let totalPAYE = 0;
    let totalUIF = 0;
    let totalSDL = 0;
    let totalBonuses = 0;
    let totalLoans = 0;
    let activeEmployeeCount = 0;

    // Get company tax rates (with defaults if not set)
    const uifRate = company?.taxSettings?.uifRate / 100 || 0.01;
    const sdlRate = company?.taxSettings?.sdlRate / 100 || 0.005;
    const overtimeRate = company?.compensationSettings?.overtimeRate || 1.5;

    // Loop through all employees and accumulate the totals
    employees.forEach((employee) => {
      // Only count active employees in our totals
      if (employee.situation !== 'Active') return;

      activeEmployeeCount++;

      // Salary components
      const baseSalary = employee.salary?.baseSalary || 0;
      const overtimeHours = employee.salary?.overtime || 0;
      const bonus = employee.salary?.bonus || 0;
      
      // Calculate overtime pay (hours * hourly rate)
      // Assuming baseSalary is monthly, we calculate hourly rate as (baseSalary / 160) - standard 160 working hours/month
      const hourlyRate = baseSalary / 160;
      const overtimePay = overtimeHours * hourlyRate * overtimeRate;

      // Add to totals
      totalBaseSalary += baseSalary;
      totalOvertimeHours += overtimeHours;
      totalOvertimePay += overtimePay;
      totalBonuses += bonus;

      // Deductions
      totalHealthInsuranceDeductions += employee.salary?.deductions?.healthInsurance || 0;
      totalRetirementFundDeductions += employee.salary?.deductions?.retirementFund || 0;
      totalLoans += employee.salary?.deductions?.loans || 0;
      totalPAYE += employee.taxInformation?.monthlyTax || 0;

      // Calculate statutory deductions
      const gross = baseSalary + overtimePay + bonus;
      totalUIF += gross * uifRate;
      totalSDL += gross * sdlRate;
    });

    // Calculate total deductions (all types)
    const totalStatutoryDeductions = totalUIF + totalSDL;
    const totalVoluntaryDeductions = totalHealthInsuranceDeductions + totalRetirementFundDeductions;
    const totalDeductions = totalStatutoryDeductions + totalVoluntaryDeductions + totalPAYE + totalLoans;

    // Calculate gross and net totals
    const totalGross = totalBaseSalary + totalOvertimePay + totalBonuses;
    const totalNet = totalGross - totalDeductions;

    return {
      // Employee counts
      totalEmployees: employees.length,
      activeEmployeeCount,

      // Salary components
      totalBaseSalary: parseFloat(totalBaseSalary.toFixed(2)),
      totalOvertimeHours: parseFloat(totalOvertimeHours.toFixed(2)),
      totalOvertimePay: parseFloat(totalOvertimePay.toFixed(2)),
      totalBonuses: parseFloat(totalBonuses.toFixed(2)),
      totalGross: parseFloat(totalGross.toFixed(2)),

      // Deductions breakdown
      totalPAYE: parseFloat(totalPAYE.toFixed(2)),
      totalUIF: parseFloat(totalUIF.toFixed(2)),
      totalSDL: parseFloat(totalSDL.toFixed(2)),
      totalHealthInsuranceDeductions: parseFloat(totalHealthInsuranceDeductions.toFixed(2)),
      totalRetirementFundDeductions: parseFloat(totalRetirementFundDeductions.toFixed(2)),
      totalLoans: parseFloat(totalLoans.toFixed(2)),
      totalStatutoryDeductions: parseFloat(totalStatutoryDeductions.toFixed(2)),
      totalVoluntaryDeductions: parseFloat(totalVoluntaryDeductions.toFixed(2)),
      totalDeductions: parseFloat(totalDeductions.toFixed(2)),

      // Net pay
      totalNet: parseFloat(totalNet.toFixed(2)),

      // Averages
      averageGross: activeEmployeeCount > 0 ? parseFloat((totalGross / activeEmployeeCount).toFixed(2)) : 0,
      averageNet: activeEmployeeCount > 0 ? parseFloat((totalNet / activeEmployeeCount).toFixed(2)) : 0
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
  recalculateUserSalary,
  generateEmployeePdfPayslip
};
