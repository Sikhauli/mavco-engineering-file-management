const Leave = require('../models/leave'); 
const Payslip = require('../models/Payslip');

class PayrollCalculator {
  constructor(options = {}) {
    this.tables = options.tables || this.getDefaultTaxTables();
    this.currency = 'ZAR';
    this.sdlEnabled = options.sdlEnabled !== undefined ? options.sdlEnabled : true;
  }

  getDefaultTaxTables() {
    return {
      taxYear: "2026 (1 March 2025 - 28 February 2026)",
      rebates: {
        primary: 17235,
        secondary: 9444,
        tertiary: 3145,
      },
      brackets: [
        { threshold: 0, baseTax: 0, rate: 0.18 },
        { threshold: 237100, baseTax: 42678, rate: 0.26 },
        { threshold: 370500, baseTax: 77362, rate: 0.31 },
        { threshold: 512800, baseTax: 121475, rate: 0.36 },
        { threshold: 673000, baseTax: 179147, rate: 0.39 },
        { threshold: 857900, baseTax: 251258, rate: 0.41 },
        { threshold: 1817000, baseTax: 644489, rate: 0.45 },
      ],
      uifCapMonthly: 17712,
      rates: {
        uifEmployee: 0.01,
        uifEmployer: 0.01,
        sdlEmployer: 0.01
      },
      sdlAnnualThreshold: 500000,
      eti: {
        enabled: true,
        age: { min: 18, maxInclusive: 29 },
        monthsMax: 24,
        hoursStandardPerMonth: 160,
        minWageMonthly: 2500,
        maxRemunerationMonthly: 7500,
        first12: {
          cap: 1500,
          below2500Rate: 0.60,
          plateauFrom: 2500,
          plateauTo: 5499.99,
          declineFrom: 5500,
          declineTo: 7500,
          declineRate: 0.75
        },
        second12: {
          cap: 750,
          below2500Rate: 0.30,
          plateauFrom: 2500,
          plateauTo: 5499.99,
          declineFrom: 5500,
          declineTo: 7500,
          declineRate: 0.375
        }
      }
    };
  }

  getAge(idNumber, referenceDate = new Date()) {
    if (!idNumber) return 25;
    
    const id = idNumber.toString().trim();
    if (id.length !== 13 || !/^\d{13}$/.test(id)) return 25;
    
    try {
      const yearPart = id.substring(0, 2);
      const monthPart = id.substring(2, 4);
      const dayPart = id.substring(4, 6);
      
      const year = parseInt(yearPart);
      const month = parseInt(monthPart) - 1;
      const day = parseInt(dayPart);
      
      if (month < 0 || month > 11 || day < 1 || day > 31) return 25;
      
      let fullYear = year;
      const currentYear = new Date().getFullYear();
      const currentShortYear = currentYear % 100;
      
      if (year <= currentShortYear) {
        fullYear = 2000 + year;
      } else {
        fullYear = 1900 + year;
      }
      
      const birthDate = new Date(fullYear, month, day);
      if (Number.isNaN(birthDate.getTime())) return 25;
      
      const refDate = new Date(referenceDate);
      let age = refDate.getFullYear() - birthDate.getFullYear();
      const m = refDate.getMonth() - birthDate.getMonth();
      
      if (m < 0 || (m === 0 && refDate.getDate() < birthDate.getDate())) {
        age--;
      }
      
      if (age < 16 || age > 80) return 25;
      
      return age;
      
    } catch (error) {
      return 25;
    }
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
    
    let bracket = brackets[0];
    for (let i = 1; i < brackets.length; i++) {
      if (annualTaxableIncome > brackets[i].threshold) bracket = brackets[i];
    }
    
    const tax = bracket.baseTax + (annualTaxableIncome - bracket.threshold) * bracket.rate;
    const rebate = this.getRebateByAge(age);
    return Math.max(0, tax - rebate);
  }

  calculateMonthlyPAYEFromMonthlyGross(grossMonthly, employee) {
    if (grossMonthly <= 0) return 0;
    
    // Use the employee's tax number to check SARS compliance status (if possible)
    // Check for compliance first to handle scenarios like non-compliant employers.

    const annual = grossMonthly * 12;
    const idNumber = employee?.identityNumber || employee?.idNumber;
    const age = this.getAge(idNumber);
    
    const annualPAYE = this.calculateAnnualPAYE(annual, age);
    const monthlyPAYE = annualPAYE / 12;
    
    return Math.max(0,  Math.floor(monthlyPAYE));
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

  monthsBetween(startDate, endDate) {
    if (!startDate || !endDate) return 0;
    const s = new Date(startDate);
    const e = new Date(endDate);
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 0;
    let months = (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth());
    if (e.getDate() < s.getDate()) months -= 1;
    return Math.max(0, months);
  }

  calculateEmploymentPeriod(employee) {
    const { employeeType, employmentDetails } = employee;
    const startDate = employmentDetails?.startDate;
    
    if (!startDate) {
      return { months: 0, isValid: false };
    }
    
    const currentDate = new Date();
    const monthsEmployed = this.monthsBetween(startDate, currentDate);
    
    let isValid = true;
    
    if (employeeType === 'PERMANENT') {
      const minMonthsRequired = 3;
      isValid = monthsEmployed >= minMonthsRequired;
    } else if (employeeType === 'CONTRACT') {
      const endDate = employmentDetails?.endDate;
      if (endDate) {
        isValid = currentDate <= new Date(endDate);
      }
    }
    
    return {
      months: monthsEmployed,
      isValid: isValid,
      startDate: startDate,
      employeeType: employeeType
    };
  }

  calculateETIMonthly({ grossMonthly, employee, payPeriod, payeMonthly, hoursWorked }) {
    const t = this.tables.eti;
    if (!t?.enabled) return { applied: 0, computed: 0, proRataFactor: 1 };
    
    const idNumber = employee?.identityNumber || employee?.idNumber;
    const referenceDate = new Date();
    const age = this.getAge(idNumber, referenceDate);
    
    if (age == null) return { applied: 0, computed: 0, proRataFactor: 1 };
    if (age < t.age.min || age > t.age.maxInclusive) return { applied: 0, computed: 0, proRataFactor: 1 };
  
    if (grossMonthly > t.maxRemunerationMonthly) return { applied: 0, computed: 0, proRataFactor: 1 };
    if (grossMonthly < t.minWageMonthly) return { applied: 0, computed: 0, proRataFactor: 1 };

    const employmentPeriod = this.calculateEmploymentPeriod(employee);
    if (!employmentPeriod.isValid) return { applied: 0, computed: 0, proRataFactor: 1 };

    const startDate = employee?.employmentDetails?.startDate;
    const etiMonths = this.monthsBetween(startDate, payPeriod?.endDate || new Date());
    
    if (etiMonths <= 0 || etiMonths >= t.monthsMax) return { applied: 0, computed: 0, proRataFactor: 1 };
    if (!Number.isFinite(grossMonthly) || grossMonthly <= 0) return { applied: 0, computed: 0, proRataFactor: 1 };

    const band = etiMonths < 12 ? t.first12 : t.second12;

    let computed = 0;
    
    if (grossMonthly < 2500) {
      computed = band.below2500Rate * grossMonthly;
    } else if (grossMonthly <= band.plateauTo) {
      computed = band.cap;
    } else if (grossMonthly <= band.declineTo) {
      const over = grossMonthly - band.declineFrom;
      const width = band.declineTo - band.declineFrom;
      const remaining = Math.max(0, 1 - over / width);
      computed = band.cap * Math.max(0, remaining) * (band.declineRate / band.below2500Rate);
    } else {
      computed = 0;
    }

    computed = Math.min(computed, band.cap);

    const standard = t.hoursStandardPerMonth || 160;
    const factor = hoursWorked && hoursWorked > 0 ? Math.min(1, hoursWorked / standard) : 1;
    computed = computed * factor;

    const applied = Math.max(0, Math.min(payeMonthly || 0, computed));
    
    return { 
      applied: Number(applied.toFixed(2)), 
      computed: Number(computed.toFixed(2)), 
      proRataFactor: Number(factor.toFixed(4)) 
    };
  }

  async calculateLeaveDeduction(employeeId, payPeriod, dailyRate) {
    const unpaidLeaves = await Leave.find({
      employee: employeeId,
      status: 'approved',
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

  async calculatePayrun(payrun) {
    let totalGross = 0;
    let totalDeductions = 0;
    let totalEmployer = 0;
    let totalEmployerRelief = 0;

    for (const empPayroll of payrun.employees) {
      const employee = empPayroll.employee;
      
      if (!employee || employee.notFound || typeof employee === 'string') {
        empPayroll.totals = {
          gross: 0,
          deductions: 0,
          net: 0,
          employerContributions: 0,
          employerRelief: 0,
          currency: this.currency,
        };
        continue;
      }

      const employmentPeriod = this.calculateEmploymentPeriod(employee);
      if (!employmentPeriod.isValid) {
        empPayroll.totals = {
          gross: 0,
          deductions: 0,
          net: 0,
          employerContributions: 0,
          employerRelief: 0,
          currency: this.currency,
          status: 'INVALID_EMPLOYMENT_PERIOD'
        };
        continue;
      }

      const currentSalary = Number(employee?.employmentDetails?.salary || 0);
      const currentStipend = Number(employee?.employmentDetails?.stipendAmount || 0);
      const currentEarningsAmount = this.sumAmounts(empPayroll.earnings);
      
      let expectedAmount = 0;
      if (employee.type === 'LEARNER') {
        expectedAmount = currentStipend;
      } else {
        expectedAmount = currentSalary;
      }
      
      if ((currentEarningsAmount !== expectedAmount && expectedAmount > 0) || 
          (empPayroll.earnings.length === 0 && expectedAmount > 0)) {
        
        empPayroll.earnings = [];
        
        if (employee.type === 'LEARNER') {
          empPayroll.earnings.push({ 
            type: 'stipend', 
            amount: currentStipend, 
            description: 'Monthly Stipend', 
            currency: this.currency 
          });
        } else {
          empPayroll.earnings.push({ 
            type: 'basic', 
            amount: currentSalary, 
            description: 'Basic Salary', 
            currency: this.currency 
          });
        }
        
        empPayroll.deductions = empPayroll.deductions.filter(d => 
          !['tax', 'uif', 'sdl', 'leave'].includes((d?.type || '').toLowerCase())
        );
      }

      const grossMonthly = this.sumAmounts(empPayroll.earnings);

      if (!Array.isArray(empPayroll.deductions)) empPayroll.deductions = [];

      empPayroll.deductions = empPayroll.deductions.filter(d => !['tax','uif','sdl','leave'].includes((d?.type || '').toLowerCase()));

      if (grossMonthly > 0) {
        const payeMonthly = this.calculateMonthlyPAYEFromMonthlyGross(grossMonthly, employee);
        const uifEmployee = this.calculateUIFEmployeeMonthly(grossMonthly);
        const sdlEmployer = this.calculateSDLEmployerMonthly(grossMonthly);
        const uifEmployer = this.calculateUIFEmployerMonthly(grossMonthly);

        const dailyRate = grossMonthly / 30;
        const leaveDeduct = await this.calculateLeaveDeduction(employee._id, payrun.payPeriod, dailyRate);

        const hoursWorked = (empPayroll.earnings || []).reduce((sum, e) => sum + Number(e.hours || 0), 0);

        const { applied: etiApplied } = this.calculateETIMonthly({
          grossMonthly,
          employee,
          payPeriod: payrun.payPeriod,
          payeMonthly,
          hoursWorked,
        });

        if (payeMonthly > 0) {
          empPayroll.deductions.push({ 
            type: 'tax', 
            amount: Number(payeMonthly.toFixed(2)), 
            description: 'PAYE', 
            currency: this.currency 
          });
        }
        
        empPayroll.deductions.push({ 
          type: 'uif', 
          amount: Number(uifEmployee.toFixed(2)), 
          description: 'UIF (Employee)', 
          currency: this.currency 
        });
        
        if (leaveDeduct > 0) {
          empPayroll.deductions.push({ 
            type: 'leave', 
            amount: Number(leaveDeduct.toFixed(2)), 
            description: 'Unpaid Leave', 
            currency: this.currency 
          });
        }

        const deductions = this.sumAmounts(empPayroll.deductions);
        const net = grossMonthly - deductions;
        
        const employerContributions = Number((sdlEmployer + uifEmployer).toFixed(2));

        empPayroll.totals = {
          gross: Number(grossMonthly.toFixed(2)),
          deductions: Number(deductions.toFixed(2)),
          net: Number(net.toFixed(2)),
          employerContributions: employerContributions,
          employerRelief: Number(etiApplied.toFixed(2)),
          currency: this.currency,
        };

        totalGross += grossMonthly;
        totalDeductions += deductions;
        totalEmployer += employerContributions;
        totalEmployerRelief += etiApplied;

      } else {
        empPayroll.totals = {
          gross: 0,
          deductions: 0,
          net: 0,
          employerContributions: 0,
          employerRelief: 0,
          currency: this.currency,
        };
      }
    }

    payrun.totals = {
      totalGross: Number(totalGross.toFixed(2)),
      totalDeductions: Number(totalDeductions.toFixed(2)),
      totalNet: Number((totalGross - totalDeductions).toFixed(2)),
      totalEmployer: Number(totalEmployer.toFixed(2)),
      totalEmployerRelief: Number(totalEmployerRelief.toFixed(2)),
      employeeCount: payrun.employees.length,
      currency: this.currency,
    };

    return payrun;
  }
}

module.exports = PayrollCalculator;