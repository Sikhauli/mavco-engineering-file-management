const Leave = require('../models/leave'); 
const Payslip = require('../models/Payslip');

class PayrollCalculator {
  constructor(options = {}) {
    this.tables = options.tables || this.getDefaultTaxTables();
    this.currency = 'ZAR';
    this.sdlEnabled = options.sdlEnabled !== undefined ? options.sdlEnabled : true;
  }

  getDefaultTaxTables() {
    // NOTE: Replace with current SARS tables and store per year in DB
    return {
      rebates: {
        primary: 14958,
        secondary: 8199,
        tertiary: 2736,
      },
      // Annual brackets: threshold, baseTax up to threshold, marginal rate above
      brackets: [
        { threshold: 0,      baseTax: 0,     rate: 0.18 },
        { threshold: 226000, baseTax: 40680, rate: 0.26 },
        { threshold: 353100, baseTax: 73726, rate: 0.31 },
        { threshold: 488700, baseTax: 115762, rate: 0.36 },
        { threshold: 641400, baseTax: 170734, rate: 0.39 },
        { threshold: 817600, baseTax: 239452, rate: 0.41 },
        { threshold: 1731600, baseTax: 614192, rate: 0.45 },
      ],
      uifCapMonthly: 17712, // capped remuneration per month
      rates: { uifEmployee: 0.01, uifEmployer: 0.01, sdlEmployer: 0.01 },
      sdlAnnualThreshold: 500000, // employer payroll threshold (not applied per-employee)
    };
  }

  getAge(dateOfBirth, referenceDate = new Date()) {
    if (!dateOfBirth) return null;
    const dob = new Date(dateOfBirth);
    let age = referenceDate.getFullYear() - dob.getFullYear();
    const m = referenceDate.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && referenceDate.getDate() < dob.getDate())) age--;
    return age;
  }

  getRebateByAge(age) {
    const { rebates } = this.tables;
    if (age == null) return rebates.primary;
    if (age >= 75) return rebates.primary + rebates.secondary + rebates.tertiary;
    if (age >= 65) return rebates.primary + rebates.secondary;
    return rebates.primary;
  }

  calculateAnnualPAYE(annualTaxableIncome, age) {
    if (annualTaxableIncome <= 0) return 0;
    const { brackets } = this.tables;
    // Find highest bracket threshold not exceeding income
    let bracket = brackets[0];
    for (let i = 1; i < brackets.length; i++) {
      if (annualTaxableIncome > brackets[i].threshold) bracket = brackets[i];
    }
    const tax = bracket.baseTax + (annualTaxableIncome - bracket.threshold) * bracket.rate;
    const rebate = this.getRebateByAge(age);
    return Math.max(0, tax - rebate);
  }

  calculateMonthlyPAYEFromMonthlyGross(grossMonthly, employee) {
    const annual = grossMonthly * 12;
    const age = this.getAge(employee?.personalDetails?.dateOfBirth || employee?.dateOfBirth);
    const annualPAYE = this.calculateAnnualPAYE(annual, age);
    return annualPAYE / 12;
  }

  calculateUIFEmployeeMonthly(grossMonthly) {
    const cap = this.tables.uifCapMonthly;
    return Math.min(grossMonthly, cap) * this.tables.rates.uifEmployee;
  }

  calculateUIFEmployerMonthly(grossMonthly) {
    const cap = this.tables.uifCapMonthly;
    return Math.min(grossMonthly, cap) * this.tables.rates.uifEmployer;
  }

  calculateSDLEmployerMonthly(grossMonthly) {
    if (!this.sdlEnabled) return 0;
    return grossMonthly * this.tables.rates.sdlEmployer;
  }

  async calculateLeaveDeduction(employeeId, payPeriod, dailyRate) {
    const unpaidLeaves = await Leave.find({
      employee: employeeId,
      status: 'approved',
      // overlap with period
      startDate: { $lte: payPeriod.endDate },
      endDate: { $gte: payPeriod.startDate },
      leaveType: 'unpaid'
    });
    if (!unpaidLeaves || unpaidLeaves.length === 0) return 0;
    return unpaidLeaves.reduce((sum, leave) => sum + (leave.duration * dailyRate), 0);
  }

  sumAmounts(list = []) {
    return (list || []).reduce((s, x) => s + Number(x?.amount || 0), 0);
  }

  // Enhanced calculatePayrun: monthly-normalized, adds statutory deductions and employer contributions
  async calculatePayrun(payrun) {
    let totalGross = 0;
    let totalDeductions = 0;

    for (const empPayroll of payrun.employees) {
      const employee = empPayroll.employee;

      // Use existing earnings; if none, attempt a basic salary from employmentDetails
      if (!Array.isArray(empPayroll.earnings)) empPayroll.earnings = [];
      if (empPayroll.earnings.length === 0 && employee?.employmentDetails?.salary) {
        empPayroll.earnings.push({ type: 'basic', amount: Number(employee.employmentDetails.salary) || 0, description: 'Basic Salary', currency: this.currency });
      }

      const grossMonthly = this.sumAmounts(empPayroll.earnings);
      if (!Array.isArray(empPayroll.deductions)) empPayroll.deductions = [];

      // Remove prior auto-calculated statutory lines to avoid duplicates
      empPayroll.deductions = empPayroll.deductions.filter(d => !['tax','uif','sdl'].includes((d?.type || '').toLowerCase()));

      // Statutory calculations
      const payeMonthly = this.calculateMonthlyPAYEFromMonthlyGross(grossMonthly, employee);
      const uifEmployee = employee?.taxDetails?.uifExempt ? 0 : this.calculateUIFEmployeeMonthly(grossMonthly);
      const sdlEmployer = employee?.taxDetails?.sdlExempt ? 0 : this.calculateSDLEmployerMonthly(grossMonthly);
      const uifEmployer = employee?.taxDetails?.uifExempt ? 0 : this.calculateUIFEmployerMonthly(grossMonthly);

      // Leave deductions (rough: gross/30 per day) — optional
      const dailyRate = grossMonthly / 30;
      const leaveDeduct = await this.calculateLeaveDeduction(employee._id, payrun.payPeriod, dailyRate);

      // Push statutory deductions
      if (payeMonthly > 0) empPayroll.deductions.push({ type: 'tax', amount: Number(payeMonthly.toFixed(2)), description: 'PAYE', currency: this.currency });
      if (uifEmployee > 0) empPayroll.deductions.push({ type: 'uif', amount: Number(uifEmployee.toFixed(2)), description: 'UIF (Employee)', currency: this.currency });
      if (!employee?.taxDetails?.sdlExempt && this.sdlEnabled) {
        // SDL is employer cost; not deducted from employee net, but we report via employerContributions
      }
      if (leaveDeduct > 0) empPayroll.deductions.push({ type: 'leave', amount: Number(leaveDeduct.toFixed(2)), description: 'Unpaid Leave', currency: this.currency });

      // Totals
      const deductions = this.sumAmounts(empPayroll.deductions);
      const net = grossMonthly - deductions;
      const employerContributions = Number((sdlEmployer + uifEmployer).toFixed(2));

      empPayroll.totals = { gross: Number(grossMonthly.toFixed(2)), deductions: Number(deductions.toFixed(2)), net: Number(net.toFixed(2)), employerContributions, currency: this.currency };

      totalGross += grossMonthly;
      totalDeductions += deductions;
    }

    payrun.totals = {
      totalGross: Number(totalGross.toFixed(2)),
      totalDeductions: Number(totalDeductions.toFixed(2)),
      totalNet: Number((totalGross - totalDeductions).toFixed(2)),
      employeeCount: payrun.employees.length,
      currency: this.currency,
    };

    return payrun;
  }
}

module.exports = PayrollCalculator;