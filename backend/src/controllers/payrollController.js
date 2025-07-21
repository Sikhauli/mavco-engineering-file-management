const  PayrollRun = require('../models/PayrollRun');
const  User = require('../models/user');
const  Company = require('../models/Company');
const Payslip = require('../models/Payslip');
const cron = require('node-cron');
const { GetObjectCommand, ListObjectsV2Command } = require('@aws-sdk/client-s3');
const { calculatePayrollTotals, recalculateUserSalary, generatePayrollExcel, generateEmployeePdfPayslip, routeErrors, documentExists } = require("../helpers/helper"); 
const sendEmail = require("../utils/emailHandler");
const { PayslipEmailTemplate, CompanyPayrollSummaryTemplate } = require("../utils/emailTemplate");
const { uploadToS3, generateSignedUrl, generateDownloadUrl, generateViewUrl } = require('../services/s3Service')
const { getUserPayslips } = require("../services/payslipService")
const mongoose = require('mongoose'); 

// @desc    Get payroll totals
// @route   GET /api/payroll/totals
const getPayrollTotals = async (req, res) => {
  try {
    // Calculate the payroll totals
    const payrollTotals = await calculatePayrollTotals();
    
    // Check if payrollTotals is null or empty
    if (!payrollTotals) {
      return res.status(404).json({ error: 'No payroll totals found' });
    }

    // Return success response with the payroll totals
    res.status(200).json({
      message: 'Payroll totals fetched successfully',
      payrollTotals
    });
  } catch (error) {
    console.error('Error in getting payroll totals:', error);
    
    // More specific error handling
    if (error.name === 'ValidationError') {
      return res.status(400).json({ error: error.message });
    }
    
    // Generic error handling
    res.status(500).json({ 
      error: 'Internal server error',
      details: error.message 
    });
  }
};

// GET /api/payroll/calculateTableTotals
const calculateTableTotals = async (req, res) => {
  try {
    const users = await User.find();

    const payrollData = users.map(user => {
      const { salary, paymentMethods, firstName, lastName, type } = user;

      if (type === 'SUPER-ADMIN' || !salary || typeof salary.baseSalary !== 'number') {
        return null;
      }

      const base = salary.baseSalary || 0;
      const overtime = salary.overtime || 0;
      const deductions = salary.deductions || {};
      const health = deductions.healthInsurance || 0;
      const retirement = deductions.retirementFund || 0;

      const gross = base + overtime;
      const totalDeductions = health + retirement;
      const netPay = gross - totalDeductions;

      const paymentMethod =
        (paymentMethods || []).find(pm => pm.isPrimary) || paymentMethods?.[0];
      const method = paymentMethod ? paymentMethod.methodType : 'BANK ACCOUNT';

      return {
        id: user._id.toString(),
        employee: `${firstName} ${lastName}`,
        amount: base.toFixed(2),
        overtime: overtime.toFixed(2),
        deductions: totalDeductions.toFixed(2),
        netPay: netPay.toFixed(2),
        method,
        status: salary.status || 'PENDING',
      };
    }).filter(Boolean);

    return res.status(200).json({ payrollData });

  } catch (error) {
    console.error('Error in calculateTableTotals:', error);
    return res.status(500).json({ error: 'Error calculating payroll totals' });
  }
};

// GET /api/payroll/getSettings
const getSettings = async (req, res) => {
  try {
    let settings = await Company.findOne();

    if (!settings) {
      settings = new Company(); 
      await settings.save();
    }

    res.status(200).json(settings);
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ message: 'Failed to fetch settings.' });
  }
};

// PATCH /api/payroll/settings
const updateSettings = async (req, res) => {

  try {
    // Get current company settings before update
    const oldCompanySettings = await Company.findOne({});

    if (!oldCompanySettings) {
      return res.status(404).json({ message: 'Company not found' });
    }

    // Single update operation
    const updatedCompany = await Company.findOneAndUpdate(
      {},
      req.body ,
      { new: true, runValidators: true }
    );

    // Check if any tax/deduction settings were changed
    const relevantSettings = [
      'taxSettings.uifEnabled', 'taxSettings.uifRate',
      'taxSettings.sdlEnabled', 'taxSettings.sdlRate',
      'deductionsSettings.retirementEnabled', 'deductionsSettings.retirementContribution',
      'deductionsSettings.medicalAidEnabled', 'deductionsSettings.medicalAidContribution'
    ];

    const requiresRecalculation = relevantSettings.some(setting => {
      const keys = setting.split('.');
      let oldValue = oldCompanySettings;
      let newValue = updatedCompany;
      
      for (const key of keys) {
        oldValue = oldValue?.[key];
        newValue = newValue?.[key];
        // If either becomes undefined during traversal, they're not equal
        if (oldValue === undefined || newValue === undefined) return true;
      }
      
      return JSON.stringify(oldValue) !== JSON.stringify(newValue);
    });

    let users = [];
    if (requiresRecalculation) {
      // Find all users with salary data
      users = await User.find({ 
        'salary.baseSalary': { $exists: true }
      });
      
      // Recalculate salaries in batches to avoid memory issues
      const batchSize = 100;
      for (let i = 0; i < users.length; i += batchSize) {
        const batch = users.slice(i, i + batchSize);
        
        await Promise.all(batch.map(async user => {
          try {
            const updatedUser = await recalculateUserSalary(user, updatedCompany);
            await updatedUser.save();
          } catch (error) {
            console.error(`Error recalculating salary for user ${user._id}:`, error);
            // Continue with other users even if one fails
          }
        }));
      }
    }

    res.json({
      ...updatedCompany.toObject(),
      usersRecalculated: requiresRecalculation,
      recalculatedCount: requiresRecalculation ? users.length : 0
    });
  } catch (error) {
    console.error('Error updating company:', error);
    res.status(500).json({ 
      message: 'Failed to update company settings',
      error: error.message 
    });
  }
};

const processPayroll = async () => {
  const session = await mongoose.startSession();
  session.startTransaction();

  let payrollRun;
  try {
    // 1. Get company and active employees
    const company = await Company.findOne().session(session);
    if (!company) throw new Error('Company not found');
    
    const users = await User.find({ 
      status: 'ACTIVE' // Only active employees
    }).session(session);

    if (users.length === 0) throw new Error('No active employees found');

    const today = new Date();
    const formattedDate = today.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    const isoDate = today.toISOString().split('T')[0];

    // 2. Create payroll run record
    payrollRun = new PayrollRun({
      name: `${company.name} Payroll - ${formattedDate}`,
      periodStart: new Date(today.getFullYear(), today.getMonth(), 1),
      periodEnd: new Date(today.getFullYear(), today.getMonth() + 1, 0),
      paymentDate: new Date(today.getFullYear(), today.getMonth() + 1, company.paymentSettings.payDay),
      status: 'processing',
      company: company._id,
      initiatedBy: 'system',
      employeeCount: users.length
    });
    await payrollRun.save({ session });

    const payrollData = users.map(user => user.toObject());

    const excelBuffer = await generatePayrollExcel(payrollData, company);
    const payrollTotals = await calculatePayrollTotals();

    // 4. Define S3 file details
    const s3FileName = `payrolls/${company._id}/${payrollRun._id}/${isoDate}.xlsx`;
    const displayName = `${company.name.replace(/\s+/g, '_')}_payroll_${isoDate}.xlsx`;

    // 5. Upload to S3
    await uploadToS3(
      excelBuffer,
      s3FileName,
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      displayName
    );

    // 6. Generate download URL (valid for 7 days)
    const downloadUrl = await generateSignedUrl(s3FileName);

    // 7. Update payroll run with complete details
    payrollRun.s3FileKey = s3FileName;
    payrollRun.totals = payrollTotals;
    payrollRun.status = 'completed';
    payrollRun.downloadUrl = downloadUrl;
    payrollRun.fileName = displayName;
    await payrollRun.save({ session });

    await sendEmail(
      'sikhaulivl@gmail.com',
      `[Payroll Processed] ${company.name} - ${formattedDate}`,
      CompanyPayrollSummaryTemplate(company, isoDate, payrollTotals),
      [ // attachments array
        {
          filename: `${company.name.replace(/\s+/g, '-')}-payroll-${isoDate}.xlsx`,
          content: excelBuffer,
          contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        }
      ]
    );

    await session.commitTransaction();
    
    return payrollRun;

  } catch (error) {
    await session.abortTransaction();
    console.error('Payroll processing failed:', error);
    
    if (payrollRun) {
      payrollRun.status = 'failed';
      payrollRun.error = error.message;
      await payrollRun.save({ session }).catch(e => console.error('Failed to update payroll status:', e));
    }
    
    // Add error notification logic here (Slack, Email, etc.)
    throw error;
  } finally {
    session.endSession();
  }
};

const getAllCompanyPayrolls = async (req, res) => {
  try {
    // Get paginated payrolls with additional filters
    const { page = 1, limit = 10, status, year } = req.query;
    const skip = (page - 1) * limit;
    
    const query = {};
    if (status) query.status = status;
    if (year) {
      query.paymentDate = {
        $gte: new Date(`${year}-01-01`),
        $lte: new Date(`${year}-12-31`)
      };
    }

    const payrolls = await PayrollRun.find(query)
      .sort({ paymentDate: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await PayrollRun.countDocuments(query);

    // Format dates and add download URLs (using Promise.all for async operations)
    const formattedPayrolls = await Promise.all(
      payrolls.map(async (payroll) => {
        // Only generate URLs if s3FileKey exists
        const urls = payroll.s3FileKey ? {
          downloadUrl: await generateDownloadUrl(payroll.s3FileKey).catch(() => null),
          viewUrl: await generateViewUrl(payroll.s3FileKey).catch(() => null)
        } : {};

        return {
          ...payroll,
          periodStart: payroll.periodStart.toISOString().split('T')[0],
          periodEnd: payroll.periodEnd.toISOString().split('T')[0],
          paymentDate: payroll.paymentDate.toISOString().split('T')[0],
          ...urls
        };
      })
    );

    res.json({
      success: true,
      data: formattedPayrolls,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Failed to get payrolls:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const processPaySlips = async (req, res) => {
  try {
    const company = await Company.findOne();
    const users = await User.find();

    await Promise.all(users.map(async (user) => {
      try {
        // 1. Generate PDF
        const pdfBuffer = await generateEmployeePdfPayslip(user, company);
        
        const today = new Date();
        const formattedDate = today.toLocaleDateString('en-ZA');
        const isoDate = today.toISOString().split('T')[0];
        
        // Create S3 file name
        const s3FileName = `payslips/${user._id}/${isoDate}_${user.lastName}_${user.firstName}_payslip.pdf`;
        const displayFileName = `${user.lastName}_${user.firstName}_payslip_${isoDate}.pdf`;

        // 2. Upload to S3
        await uploadToS3(
          pdfBuffer,
          s3FileName,
          'application/pdf',
          displayFileName
        );

        // 3. Save payslip metadata to MongoDB
        await Payslip.create({
          user: user._id,
          company: company._id,
          s3Key: s3FileName,
          fileName: displayFileName,
          date: today,
          month: today.getMonth() + 1,
          year: today.getFullYear()
        });

        // 4. Send email with PDF attachment
        await sendEmail(
          user.email,
          `${company.name} Payslip - ${formattedDate}`,
          PayslipEmailTemplate(user.toObject(), company, formattedDate),
          [{
            filename: displayFileName,
            content: pdfBuffer,
            contentType: 'application/pdf'
          }]
        );
        
      } catch (error) {
        console.error(`Error processing ${user.email}:`, error);
      }
    }));

    console.log('Payslip processing, upload, and database save completed');
  } catch (error) {
    console.error('Payslip processing failed:', error);
  }
};

const getUserPayslipsFun = async (req, res) => {
  try {
    const payslips = await getUserPayslips(req.params.id); 
    if (!payslips) {
      return res.status(404).json({ error: 'Payslips not found' });
    }
    res.json(payslips);
  } catch (error) {
    console.error('Error getting user payslips:', error);
    res.status(500).json({ error: 'Failed to retrieve payslips' });
  }
};

// Schedule to run 3 days before payday (using your company's payday)
const schedulePayroll = (payDay) => {
  const runDay = payDay - 3;  
  const cronDay = runDay > 0 ? runDay : 28;   
  cron.schedule(`00 08 ${cronDay} * *`, processPayroll);
  cron.schedule(`10 00 ${cronDay} * *`, processPaySlips);
};

// Initialize - get company payday and schedule
// const init = async () => {
//   try {
//     const company = await Company.findOne(); 
//     schedulePayroll(company.paymentSettings.payDay || 25);
//   } catch (error) {
//     console.error('Failed to initialize payroll scheduler:', error);
//   }
// };

// setTimeout(async () => {
//   // init();
// }, 1);



module.exports = {
  getPayrollTotals,
  calculateTableTotals,
  getSettings,
  updateSettings,
  getAllCompanyPayrolls,
  getUserPayslipsFun
};
