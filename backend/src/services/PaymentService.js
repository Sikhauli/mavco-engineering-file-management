const Wallet = require('../models/Wallet'); 
const AuditLog = require('../models/AuditLog');

class PaymentService {
    generateBankEFT(payrun, bankFormat = 'standard') {
      const { employees, company, payPeriod } = payrun;
      
      // Employee payments
      employees.forEach(emp => {
        if (emp.employee.employmentDetails.paymentMethod === 'bank') {
          fileContent += this.generateEFTRecord(emp, company);
        }
      });
      
      // File footer
      fileContent += this.generateEFTFooter(employees, payrun.totals);
    }
    
    return {
      filename: `EFT_${company.name}_${payPeriod.payDate.toISOString().split('T')[0]}.txt`,
      content: fileContent,
      totalRecords: employees.filter(emp => 
        emp.employee.employmentDetails.paymentMethod === 'bank'
      );
      
      return [
        `T${bankEmployees.length.toString().padStart(10, '0')}`,
        `${totals.totalNet.toFixed(2).padStart(15, '0')}`,
        '\n'
      ].join('');
    }
  
    async disburseToWallet(payrun) {
      // Minimal risk gate placeholder (extend with proper risk engine if needed)
      for (const empPayroll of payrun.employees) {
        if (empPayroll.employee.employmentDetails.paymentMethod === 'wallet') {
          const wallet = await Wallet.findOneAndUpdate(
            { user: empPayroll.employee._id },
            { $inc: { balance: empPayroll.totals.net } },
            { upsert: true, new: true }
          );
          wallet.transactions.push({
            type: 'salary_credit',
            amount: empPayroll.totals.net,
            currency: 'ZAR', // Default
            description: `Salary from payrun ${payrun._id}`,
            payrun: payrun._id
          });
          await wallet.save();

  generateEFTHeader(company, payPeriod) {
    return [
      `H${company.bankDetails.bankName.padEnd(30)}`,
      `${company.bankDetails.accountNumber.padEnd(30)}`,
      `${payPeriod.payDate.toISOString().split('T')[0].replace(/-/g, '')}`,
      '0'.padStart(10, '0'),
      '\n'
    ].join('');
  }

  generateEFTRecord(empPayroll, company) {
    const emp = empPayroll.employee;
    const bankDetails = emp.employmentDetails.bankDetails;
    
    return [
      `D${bankDetails.accountNumber.padEnd(30)}`,
      `${empPayroll.totals.net.toFixed(2).padStart(15, '0')}`,
      `${emp.personalDetails.firstName} ${emp.personalDetails.lastName}`.padEnd(30),
      `${bankDetails.bankName}`.padEnd(30),
      `${emp.employeeId}`,
      '\n'
    ].join('');
  }

  generateEFTFooter(employees, totals) {
    const bankEmployees = employees.filter(emp => 
      emp.employee.employmentDetails.paymentMethod === 'bank'
    );
    
    return [
      `T${bankEmployees.length.toString().padStart(10, '0')}`,
      `${totals.totalNet.toFixed(2).padStart(15, '0')}`,
      '\n'
    ].join('');
  }

  async disburseToWallet(payrun) {
    const fraudScore = await fraudCheck({ totalAmount: payrun.totals.totalNet, company: payrun.company });
    if (fraudScore > 0.8) throw new Error('Fraud risk: Manual review required');
    for (const empPayroll of payrun.employees) {
      if (empPayroll.employee.employmentDetails.paymentMethod === 'wallet') {
        const wallet = await Wallet.findOneAndUpdate(
          { user: empPayroll.employee._id },
          { $inc: { balance: empPayroll.totals.net } },
          { upsert: true, new: true }
        );
        wallet.transactions.push({
          type: 'salary_credit',
          amount: empPayroll.totals.net,
          currency: 'ZAR', // Default
          description: `Salary from payrun ${payrun._id}`,
          payrun: payrun._id
        });
        await wallet.save();

        // Log audit
        await new AuditLog({
          action: 'wallet_disbursed',
          user: empPayroll.employee._id,
          company: payrun.company,
          details: { amount: empPayroll.totals.net, payrunId: payrun._id }
        }).save();
      }
    }
    return { message: 'Wallets updated', totalDisbursed: payrun.totals.totalNet };
  }

    generateBatchPaymentCSV(payrun) {
      const headers = ['Employee ID', 'Name', 'Bank', 'Account Number', 'Amount', 'Reference'];
      let csvContent = headers.join(',') + '\n';
      
      payrun.employees.forEach(emp => {
        if (emp.employee.employmentDetails.paymentMethod === 'bank') {
          const row = [
            emp.employee.employeeId,
            `"${emp.employee.personalDetails.firstName} ${emp.employee.personalDetails.lastName}"`,
            emp.employee.employmentDetails.bankDetails.bankName,
            emp.employee.employmentDetails.bankDetails.accountNumber,
            emp.totals.net.toFixed(2),
            `SAL${payrun.payPeriod.payDate.toISOString().split('T')[0].replace(/-/g, '')}`
          ];
          csvContent += row.join(',') + '\n';
        }
      });
      
      return {
        filename: `Payroll_Batch_${payrun.payPeriod.payDate.toISOString().split('T')[0]}.csv`,
        content: csvContent
      };
    }
  }

module.exports = PaymentService;