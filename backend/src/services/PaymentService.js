const Wallet = require('../models/Wallet');
const BankTransfer = require('../models/BankTransfer');
const CashDisbursement = require('../models/CashDisbursement');
const User = require("../models/user")
const Learner = require("../models/learner")
const AuditLog = require('../models/AuditLog');
const { checkDisbursementFraud } = require('../utils/fraudScore');

class PaymentService {

  async generateBankEFT(payrun, bankFormat = 'standard') {
    const { employees, company, payPeriod } = payrun;
    let fileContent = '';
    const userRecords = [];
  
    if (bankFormat === 'standard') {
      fileContent += this.generateEFTHeader(company, payPeriod);
        
      for (const emp of employees) {
        try {
          
          // Try to find the user record in either collection
          let userRecord = await User.findById(emp.employee);
          if (!userRecord) {
            userRecord = await Learner.findById(emp.employee);
          }
  
          // If still no user record found, skip this employee
          if (!userRecord) {
            console.log(`No user record found for employee ${emp.employee}, skipping`);
            continue;
          }
  
          // Only process employees with 'bank' payment method
          if (userRecord?.employmentDetails?.paymentMethod === 'bank') {
            fileContent += this.generateEFTRecord(emp, userRecord, company);
            userRecords.push(userRecord);
          }
  
        } catch (error) {
          console.error(`Error processing employee ${emp.employee}:`, error);
        }
      }
  
      fileContent += this.generateEFTFooter(userRecords, payrun.totals);
    }
  
    return {
      filename: `EFT_${company.name}_${payPeriod.payDate.toISOString().split('T')[0]}.txt`,
      content: fileContent,
      totalRecords: userRecords.length, 
      totalAmount: payrun.totals.totalNet
    };
  }
  
  generateEFTHeader(company, payPeriod) {
    const bankName = company?.bankDetails?.bankName || '';
    const accountNumber = company?.bankDetails?.accountNumber || '';
    const payDate = payPeriod?.payDate ? 
      payPeriod.payDate.toISOString().split('T')[0].replace(/-/g, '') : 
      '00000000';
  
    return [
      `H${bankName.padEnd(30)}`,
      `${accountNumber.padEnd(30)}`,
      payDate,
      '0'.padStart(10, '0'),
      '\n'
    ].join('');
  }
  
  generateEFTRecord(empPayroll, employee, company) {

    const emp = employee;
    const bankDetails = employee.employmentDetails.bankDetails;
    
    return [
      `D${bankDetails.accountNumber.padEnd(30)}`,
      `${empPayroll.totals.net.toFixed(2).padStart(15, '0')}`,
      `${emp.firstName ? emp.firstName : emp.learnerName} ${emp.lastName ? emp.lastName : emp.surname}`.padEnd(30),
      `${bankDetails.bankName}`.padEnd(30),
      `${emp.identityNumber ? emp.identityNumber : emp.idNumber}`,
      '\n'
    ].join('');
  }

  generateEFTFooter(employees, totals) {
    const bankEmployees = employees.filter(emp => 
      emp.employmentDetails.paymentMethod === 'bank'
    );
    
    return [
      `T${bankEmployees.length.toString().padStart(10, '0')}`,
      `${totals.totalNet.toFixed(2).padStart(15, '0')}`,
      '\n'
    ].join('');
  }

  groupEmployeesByPaymentMethod(employees) {
    const grouped = {
      wallet: [],
      bank: [],
      cash: []
    };
    
    employees.forEach(empPayroll => {
      // Safely access payment method
      const employee = empPayroll.employee;
      const paymentMethod = employee?.employmentDetails?.paymentMethod || 
                          employee?.paymentMethod || 
                          'bank';
      
      if (grouped[paymentMethod]) {
        grouped[paymentMethod].push(empPayroll);
      }
    });
    
    return grouped;
  }

  async processWalletDisbursement(employees, payrun, ipAddress, userId) {
    for (const empPayroll of employees) {
      const net = empPayroll.totals.net;
      const emp = empPayroll.employee;

      const wallet = await Wallet.findOneAndUpdate(
        { userId: emp._id },
        {
          $inc: { balance: net },
          $setOnInsert: {
            userId: emp._id,
            userModel: emp.__t || "User"
          }
        },
        { upsert: true, new: true }
      );
    
      wallet.transactions.push({
        type: 'salary_credit',
        amount: net,
        currency: 'ZAR',
        description: `Salary from payrun ${payrun._id}`,
        payrun: payrun._id,
        status: 'completed',
        createdBy: userId
      });

      await wallet.save();

      await new AuditLog({
        action: 'wallet_disbursed',
        user: emp._id,
        // company: payrun.company,
        ipAddress: ipAddress,
        details: { 
          amount: net, 
          payrunId: payrun._id,
          initiatedBy: userId
        }
      }).save();
    }
  }

  async processBankDisbursement(employees, payrun, ipAddress, userId) {
    for (const empPayroll of employees) {
      const net = empPayroll.totals.net;
      const emp = empPayroll.employee;

      // Your bank transfer logic here
      await BankTransfer.create({
        employee: emp._id,
        company: payrun.company,
        amount: net,
        currency: 'ZAR',
        payrun: payrun._id,
        status: 'pending',
        bankDetails: emp.bankDetails,
        createdBy: userId
      });
    
      await new AuditLog({
        action: 'bank_disbursed',
        user: emp._id,
        company: payrun.company,
        ipAddress: ipAddress,
        details: { 
          amount: net, 
          payrunId: payrun._id,
          initiatedBy: userId,
          bankAccount: emp.bankDetails?.accountNumber
        }
      }).save();
    }
  }

  async processCashDisbursement(employees, payrun, ipAddress, userId) {
    for (const empPayroll of employees) {
      const net = empPayroll.totals.net;
      const emp = empPayroll.employee;

      // Your cash disbursement logic here
      await CashDisbursement.create({
        employee: emp._id,
        company: payrun.company,
        amount: net,
        currency: 'ZAR',
        payrun: payrun._id,
        status: 'pending',
        createdBy: userId
      });

      await new AuditLog({
        action: 'cash_disbursed',
        user: emp._id,
        company: payrun.company,
        ipAddress: ipAddress,
        details: { 
          amount: net, 
          payrunId: payrun._id,
          initiatedBy: userId
        }
      }).save();
    }
  }

  async processDisbursement(payrun, userId, ipAddress) {
    try {
      // Group employees by payment method
      const employeesByMethod = this.groupEmployeesByPaymentMethod(payrun.employees);
      const results = {
        wallet: { processed: 0, amount: 0 },
        bank: { processed: 0, amount: 0 },
        cash: { processed: 0, amount: 0 },
        fraudScore: null
      };

      // Process each payment method with fraud check
      for (const [paymentMethod, employees] of Object.entries(employeesByMethod)) {
        if (employees.length > 0) {
          const methodTotal = employees.reduce((sum, emp) => sum + emp.totals.net, 0);
          
          // Fraud check for this payment method
          const fraudScore = await checkDisbursementFraud(
            payrun, userId, ipAddress, paymentMethod
          );
          results.fraudScore = fraudScore; // Store the last fraud score
          // Process disbursement for this payment method
          if (paymentMethod === 'wallet') {
            await this.processWalletDisbursement(employees, payrun, ipAddress, userId);
            results.wallet = { processed: employees.length, amount: methodTotal };
          } else if (paymentMethod === 'bank') {
            await this.processBankDisbursement(employees, payrun, ipAddress, userId);
            results.bank = { processed: employees.length, amount: methodTotal };
          } else if (paymentMethod === 'cash') {
            await this.processCashDisbursement(employees, payrun, ipAddress, userId);
            results.cash = { processed: employees.length, amount: methodTotal };
          }
        }
      }

      return results;
    } catch (error) {
      throw error;
    }
  }

  async generateBatchPaymentCSV(payrun) {
    const headers = ['Employee ID', 'Name', 'Bank', 'Account Number', 'Amount', 'Reference'];
    let csvContent = headers.join(',') + '\n';

    for (const emp of payrun.employees) {
        try {
            // Try to find the user record in either collection
            let userRecord = await User.findById(emp.employee);
            if (!userRecord) {
                userRecord = await Learner.findById(emp.employee);
            }

            // If still no user record found, skip this employee
            if (!userRecord) {
                console.log(`No user record found for employee ${emp.employee}, skipping`);
                continue;
            }

            // Use optional chaining to safely access nested properties
            if (userRecord?.employmentDetails?.paymentMethod === 'bank') {
                const row = [
                    `${userRecord.identityNumber ? userRecord.identityNumber : userRecord.idNumber || 'N/A'}`,
                    `"${userRecord.firstName ? userRecord.firstName : userRecord.learnerName || ''} ${userRecord.lastName ? userRecord.lastName : userRecord.surname || ''}"`.trim(),
                    userRecord.employmentDetails?.bankDetails?.bankName || 'N/A',
                    userRecord.employmentDetails?.bankDetails?.accountNumber || 'N/A',
                    emp.totals.net.toFixed(2),
                    `SAL${payrun.payPeriod.payDate.toISOString().split('T')[0].replace(/-/g, '')}`
                ];
                csvContent += row.join(',') + '\n';
            }
        } catch (error) {
            console.error(`Error processing employee ${emp.employee}:`, error);
        }
    }

    return {
        filename: `Payroll_Batch_${payrun.payPeriod.payDate.toISOString().split('T')[0]}.csv`,
        content: csvContent
    };
  }
}

module.exports = PaymentService;