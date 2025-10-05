const Leave = require('../models/leave'); 
const Payslip = require('../models/Payslip');

class PayrollCalculator {
    constructor() {
      this.taxBrackets = [
        { threshold: 226000, rate: 0.18 },
        { threshold: 353100, rate: 0.26 },
        { threshold: 488700, rate: 0.31 },
        { threshold: 641400, rate: 0.36 },
        { threshold: 817600, rate: 0.39 },
        { threshold: 1731600, rate: 0.41 },
        { threshold: Infinity, rate: 0.45 }
      ];
      this.currency = 'ZAR';
    }
  
    calculatePAYE(annualSalary) {
      let tax = 0;
      let remainingIncome = annualSalary;
      
      for (let i = 0; i < this.taxBrackets.length; i++) {
        const bracket = this.taxBrackets[i];
        const prevThreshold = i === 0 ? 0 : this.taxBrackets[i - 1].threshold;
        
        const bracketIncome = Math.min(remainingIncome, bracket.threshold - prevThreshold);
        tax += bracketIncome * bracket.rate;
        remainingIncome -= bracketIncome;
        
        if (remainingIncome <= 0) break;
      }
      
      return tax / 12; // Monthly tax
    }
  
    calculateUIF(income) {
      // UIF is 1% of income, capped at R177.12 per month
      const uif = income * 0.01;
      return Math.min(uif, 177.12);
    }
  
    calculateSDL(income) {
      // SDL is 1% of income, no cap
      return income * 0.01;
    }
  
    async calculateLeaveDeduction(employeeId, payPeriod) {
      const unpaidLeaves = await Leave.find({
        employee: employeeId,
        status: 'approved',
        startDate: { $gte: payPeriod.startDate, $lte: payPeriod.endDate },
        leaveType: { $ne: 'paid' } // Assume 'annual' is unpaid
      });
      return unpaidLeaves.reduce((sum, leave) => sum + (leave.duration * (salary / 30)), 0); // Pro-rate daily
    }
 
    // Enhanced calculatePayrun: Add YTD, leave, bonuses, ZAR
    async calculatePayrun(payrun) {
      let companyYTD = { gross: 0, deductions: 0 }; // Aggregate prior

      for (const empPayroll of payrun.employees) {
        const employee = empPayroll.employee;
        let basicSalary = employee.employmentDetails.salary;
        const currency = employee.employmentDetails.salary.currency || 'ZAR';

        // Reset
        empPayroll.earnings = [];
        empPayroll.deductions = [];

        // Earnings: Basic + bonuses (from req.body or model)
        empPayroll.earnings.push({ type: 'basic', amount: basicSalary, description: 'Basic Salary', currency });
        if (empPayroll.bonus) { // Optional from createPayrun
          empPayroll.earnings.push({ type: 'bonus', amount: empPayroll.bonus, description: 'Bonus', currency });
        }
        // Learner stipend if linked
        if (employee.type === 'LEARNER') basicSalary += employee.stipendAmount || 0;

        // Deductions: Your taxes + leave
        const paye = this.calculatePAYE(basicSalary * 12);
        const uif = this.calculateUIF(basicSalary);
        const sdl = this.calculateSDL(basicSalary);
        const leaveDeduct = await this.calculateLeaveDeduction(employee._id, payrun.payPeriod);

        empPayroll.deductions.push({ type: 'tax', amount: paye, description: 'PAYE', currency });
        if (!employee.taxDetails?.uifExempt) empPayroll.deductions.push({ type: 'uif', amount: uif, description: 'UIF', currency });
        if (!employee.taxDetails?.sdlExempt) empPayroll.deductions.push({ type: 'sdl', amount: sdl, description: 'SDL', currency });
        if (leaveDeduct > 0) empPayroll.deductions.push({ type: 'leave', amount: leaveDeduct, description: 'Unpaid Leave', currency });

        // Totals
        const gross = empPayroll.earnings.reduce((sum, e) => sum + e.amount, 0);
        const deductions = empPayroll.deductions.reduce((sum, d) => sum + d.amount, 0);
        const net = gross - deductions;

        empPayroll.totals = { gross, deductions, net, employerContributions: sdl, currency };

        // YTD: Aggregate previous + current
        const priorYTD = await Payslip.aggregate([
          { $match: { employee: employee._id, 'period.endDate': { $lt: payrun.payPeriod.startDate } } },
          { $group: { _id: null, ytdGross: { $sum: '$totals.gross' }, ytdDeductions: { $sum: '$totals.deductions' } } }
        ]);
        const ytdGross = (priorYTD[0]?.ytdGross || 0) + gross;
        const ytdDeductions = (priorYTD[0]?.ytdDeductions || 0) + deductions;
        companyYTD.gross += gross; companyYTD.deductions += deductions;

        // Update payrun totals with ZAR
        payrun.totals = { totalGross: companyYTD.gross, totalDeductions: companyYTD.deductions, totalNet: companyYTD.gross - companyYTD.deductions, employeeCount: payrun.employees.length, currency: 'ZAR' };
      }

      return payrun;
    }
  }

  module.exports = PayrollCalculator;