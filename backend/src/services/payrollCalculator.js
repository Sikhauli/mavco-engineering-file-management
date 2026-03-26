const sarsTaxService = require('./SARSTaxService');
const { differenceInYears, parseISO, format } = require('date-fns');

class EnterprisePayrollCalculator {
  constructor() {
    this.sarsTax = sarsTaxService;
    
    // Feature flags for integrations (can be toggled on/off)
    this.featureFlags = {
      timesheets: {
        enabled: true,
        requireApproval: true,
        overtimeRate: 1.5,
        publicHolidayRate: 2.0,
        weekendRate: 1.5
      },
      leave: {
        enabled: true,
        paidLeaveTypes: ['annual', 'sick', 'family', 'maternity', 'paternity'],
        unpaidLeaveTypes: ['unpaid'],
        autoDeductUnpaid: true
      },
      overtime: {
        enabled: true,
        requireApproval: true,
        calculateFromTimesheet: true
      },
      pension: {
        enabled: true,
        employeeRate: 0.075,
        employerRate: 0.10, 
        taxDeductible: true,
        maxDeductibleRate: 0.275
      }
    };

    // ETI Configuration - 2026/2027 tax year values (Effective 1 April 2025 amendments)
    this.etiConfig = {
      maxAge: 29,
      minAge: 18,
      minimumWage: 30.23, // Updated per 1 March 2026 Gazetted rate
      minimumMonthlyWage: 4836.80, // (R30.23 * 160 hours)
      monthlyWageBrackets: [
        { 
          min: 0, 
          max: 2499.99, 
          formula: "60% of Monthly Remuneration",
          secondYearFormula: "30% of Monthly Remuneration" 
        },
        { 
          min: 2500, 
          max: 5499.99, 
          amount: 1500, // Fixed max first 12 months
          secondYearAmount: 750 
        },
        { 
          min: 5500, 
          max: 7499.99, 
          formula: "1500 - (75% * (Remuneration - 5500))",
          secondYearFormula: "750 - (37.5% * (Remuneration - 5500))"
        },
        { 
          min: 7500, 
          max: Infinity, 
          amount: 0 
        }
      ],
      first12MonthsMultiplier: 1.0,
      next12MonthsMultiplier: 0.5,
      maxMonthsClaimable: 24
    };

    // SDL Configuration - 2026/2027 tax year
    this.sdlConfig = {
      rate: 0.01, // remains 1%
      threshold: 500000, // Annual payroll threshold remains R500,000
      minLevyPerMonth: 0
    };

  }

  async initialize() {
    await this.sarsTax.initialize();
  }

  safeParseDate(dateValue, defaultValue = null) {
    if (!dateValue) return defaultValue;
    
    try {
      if (dateValue instanceof Date) {
        return dateValue;
      }
      if (typeof dateValue === 'string') {
        return parseISO(dateValue);
      }
      // Handle MongoDB Date objects
      if (typeof dateValue === 'object' && dateValue.toDate) {
        return dateValue.toDate();
      }
      return defaultValue;
    } catch (error) {
      console.warn('Date parsing error:', error);
      return defaultValue;
    }
  }

  // Method to update feature flags dynamically
  updateFeatureFlags(flags) {
    this.featureFlags = {
      ...this.featureFlags,
      ...flags
    };
    console.log('Feature flags updated:', this.featureFlags);
  }

  /**
   * Enable/disable timesheet integration
  */
  setTimesheetEnabled(enabled) {
    this.featureFlags.timesheets.enabled = enabled;
    console.log(`Timesheet integration ${enabled ? 'enabled' : 'disabled'}`);
  }

  /**
   * Enable/disable leave integration
  */
  setLeaveEnabled(enabled) {
    this.featureFlags.leave.enabled = enabled;
    console.log(`Leave integration ${enabled ? 'enabled' : 'disabled'}`);
  }

  /**
   * Enable/disable overtime integration
  */
  setOvertimeEnabled(enabled) {
    this.featureFlags.overtime.enabled = enabled;
    console.log(`Overtime integration ${enabled ? 'enabled' : 'disabled'}`);
  }

  /**
   * Enable/disable pension integration
  */
  setPensionEnabled(enabled) {
    this.featureFlags.pension.enabled = enabled;
    console.log(`Pension ${enabled ? 'enabled' : 'disabled'}`);
  }

  /**
   * Configure leave types (which are paid vs unpaid)
  */
  configureLeaveTypes(paidTypes = [], unpaidTypes = []) {
    if (paidTypes.length > 0) {
      this.featureFlags.leave.paidLeaveTypes = paidTypes;
    }
    if (unpaidTypes.length > 0) {
      this.featureFlags.leave.unpaidLeaveTypes = unpaidTypes;
    }
    console.log('Leave types configured:', this.featureFlags.leave);
  }

  /**
   * Configure overtime rates
  */
  configureOvertimeRates(rates) {
    this.featureFlags.timesheets = {
      ...this.featureFlags.timesheets,
      ...rates
    };
    console.log('Overtime rates configured:', this.featureFlags.timesheets);
  }

  /**
   * Configure pension rates
  */
  configurePensionRates(rates) {
    this.featureFlags.pension = {
      ...this.featureFlags.pension,
      ...rates
    };
    console.log('Pension rates configured:', this.featureFlags.pension);
  }

  /**
   * Calculate complete payrun with all enterprise integrations
  */
  async calculatePayrun(payrun, options = {}) {
    const {
      includeTimesheets = true,
      includeLeave = true,
      includeOvertime = true,
      includeETI = true,
      includeSDL = true,
      autoApprove = false,
      simulation = false,
      calculatedBy = 'system'
    } = options;

    // Ensure SARS tax data is loaded
    if (!this.sarsTax.taxData) {
      await this.sarsTax.initialize();
    }

    const taxYear = this.sarsTax.taxData.year;
    const assessmentYear = this.sarsTax.taxData.assessmentYear;

    // Update payrun tax year info
    payrun.taxYear = {
      year: taxYear,
      assessmentYear: assessmentYear,
      sarsDataVersion: this.sarsTax.taxData.lastUpdated
    };

    // Initialize enterprise totals
    payrun.enterpriseTotals = this.initializeEnterpriseTotals();

    // Process each employee
    for (const empPayroll of payrun.employees) {
      try {
        await this.calculateEmployeePayroll(empPayroll, payrun, {
          includeTimesheets,
          includeLeave,
          includeOvertime,
          includeETI,
          includeSDL
        });
        
        // Accumulate enterprise totals
        this.accumulateEnterpriseTotals(payrun.enterpriseTotals, empPayroll);
      } catch (error) {
        console.error(`Failed to calculate payroll for employee ${empPayroll.employee}:`, error);
        empPayroll.status = 'held';
        empPayroll.holdReason = error.message;
      }
    }

    // Calculate SDL on total leviable amount
    if (includeSDL) {
      await this.calculateSDL(payrun);
    }

    // APPLY ETI AT COMPANY LEVEL 
    if (includeETI) {
      this.applyETI(payrun);
    }

    // Final totals calculation
    payrun.recalculateTotals();
    this.finalizeEnterpriseTotals(payrun);
    
    payrun.markModified('enterpriseTotals');

    if (!simulation) {
      payrun.status = payrun.status;
      payrun.stages.calculation = {
        completed: true,
        at: new Date(),
        by: calculatedBy
      };
    }

    return payrun;
  }

  initializeEnterpriseTotals() {
    return {
      // Earnings
      totalBasicSalary: 0,
      totalOvertime: 0,
      totalLeavePayouts: 0,
      totalAllowances: 0,
      totalOtherEarnings: 0,
      totalGrossEarnings: 0,
      
      // Taxable Income
      totalTaxableIncome: 0,
      totalPensionableEarnings: 0,
      totalUifEarnings: 0,
      
      // Employee Deductions
      totalPAYE: 0,
      totalUIFEmployee: 0,
      totalPensionEmployee: 0,
      totalOtherDeductions: 0,
      totalDeductions: 0,
      
      // Employer Contributions
      totalPensionEmployer: 0,
      totalUIFEmployer: 0,
      totalSDL: 0,
      totalEmployerContributions: 0,
      
      // ETI
      totalETICredits: 0,
      totalETIUtilized: 0,
      totalETICarriedForward: 0,
      
      // Nett Calculations
      totalNetPay: 0,
      totalCostToCompany: 0,
      
      // EMP201 Components
      emp201: {
        totalPAYE: 0,
        totalUIF: 0, // Combined employee + employer
        totalSDL: 0,
        totalLevies: 0
      },
      
      // Liabilities
      liabilities: {
        payeLiability: 0,
        uifLiability: 0,
        sdlLiability: 0,
        pensionLiability: 0,
        totalLiabilities: 0
      },
      
      // Employee counts
      employeeCount: 0,
      etiEligibleCount: 0,
      etiClaimedCount: 0
    };
  }

  accumulateEnterpriseTotals(totals, empPayroll) {
    if (!empPayroll.totals || empPayroll.status === 'held') return;
    
    totals.employeeCount++;
    
    // Earnings
    totals.totalBasicSalary += empPayroll.calculations?.basicSalary || 0;
    totals.totalOvertime += empPayroll.calculations?.overtimeEarnings || 0;
    totals.totalGrossEarnings += empPayroll.totals.gross || 0;
    totals.totalTaxableIncome += empPayroll.totals.taxable || 0;
    totals.totalPensionableEarnings += empPayroll.calculations?.pensionableEarnings || 0;
    totals.totalUifEarnings += (empPayroll.calculations?.uifEarnings || 0) * 12;
    
    // Deductions
    const payeDeduction = empPayroll.deductions?.find(d => d.type === 'paye')?.amount || 0;
    const uifDeduction = empPayroll.deductions?.find(d => d.type === 'uif');
    const uifAmount = uifDeduction?.amount || 0;
    const uifEmployerMatch = uifDeduction?.employerMatch || uifAmount || 0; // ✅ FIXED: Ensure employer match
    
    const pensionDeduction = empPayroll.deductions?.find(d => d.type === 'pension')?.amount || 0;
    
    totals.totalPAYE += payeDeduction;
    totals.totalUIFEmployee += uifAmount;
    totals.totalPensionEmployee += pensionDeduction;
    totals.totalDeductions += empPayroll.totals.deductions || 0;
    
    // ✅ FIXED: Explicitly add UIF employer to totalUIFEmployer
    totals.totalUIFEmployer += uifEmployerMatch;
    
    // Employer Contributions
    const pensionEmployer = empPayroll.deductions?.find(d => d.type === 'pension')?.employerMatch || 0;
    
    totals.totalPensionEmployer += pensionEmployer;
    // ✅ FIXED: Add UIF employer to total employer contributions
    totals.totalEmployerContributions += (empPayroll.totals.employerContributions || 0) + uifEmployerMatch;
    
    // ETI
    if (empPayroll.etiCalculation?.creditAmount > 0) {
      totals.totalETICredits += empPayroll.etiCalculation.creditAmount;
      totals.totalETIUtilized += empPayroll.etiCalculation.utilizedAmount || 0;
      totals.totalETICarriedForward += empPayroll.etiCalculation.carriedForward || 0;
      totals.etiClaimedCount++;
    }
    if (empPayroll.etiCalculation?.isEligible) {
      totals.etiEligibleCount++;
    }
    
    // Nett
    totals.totalNetPay += empPayroll.totals.net || 0;
    totals.totalCostToCompany += empPayroll.totals.costToCompany || 0;
    
    // EMP201 accumulations
    totals.emp201.totalPAYE += payeDeduction;
    totals.emp201.totalUIF += (uifAmount + uifEmployerMatch); // ✅ Now includes employer
    
    // Liabilities
    totals.liabilities.payeLiability += payeDeduction;
    totals.liabilities.uifLiability += (uifAmount + uifEmployerMatch); // ✅ Now includes employer
    totals.liabilities.pensionLiability += (pensionDeduction + pensionEmployer);
    
    // Debug log for verification
    console.log(`Accumulated for employee ${empPayroll.employee}:`, {
      uifEmployee: uifAmount,
      uifEmployer: uifEmployerMatch,
      totalUIFEmployerSoFar: totals.totalUIFEmployer
    });
  }

  async calculateSDL(payrun) {
    const leviableAmount = payrun.enterpriseTotals.totalGrossEarnings;
    const sdlAmount = leviableAmount * this.sdlConfig.rate;
    
    payrun.enterpriseTotals.totalSDL = Math.round(sdlAmount * 100) / 100;
    payrun.enterpriseTotals.totalEmployerContributions += payrun.enterpriseTotals.totalSDL;
    payrun.enterpriseTotals.totalCostToCompany += payrun.enterpriseTotals.totalSDL;
    
    // Update EMP201
    payrun.enterpriseTotals.emp201.totalSDL = payrun.enterpriseTotals.totalSDL;
    
    // ✅ FIXED: Ensure totalUIFEmployer is included in total levies
    const totalUIF = (payrun.enterpriseTotals.totalUIFEmployee || 0) + 
                     (payrun.enterpriseTotals.totalUIFEmployer || 0);
    
    payrun.enterpriseTotals.emp201.totalLevies = 
      payrun.enterpriseTotals.emp201.totalPAYE + 
      totalUIF + 
      payrun.enterpriseTotals.totalSDL;
    
    // Update liabilities
    payrun.enterpriseTotals.liabilities.sdlLiability = payrun.enterpriseTotals.totalSDL;
    payrun.enterpriseTotals.liabilities.uifLiability = totalUIF; // ✅ Updated to include both
    
    payrun.enterpriseTotals.liabilities.totalLiabilities = 
      payrun.enterpriseTotals.liabilities.payeLiability +
      totalUIF +
      payrun.enterpriseTotals.liabilities.sdlLiability +
      payrun.enterpriseTotals.liabilities.pensionLiability;
      
    console.log('SDL Calculation:', {
      gross: leviableAmount,
      sdl: sdlAmount,
      totalUIFEmployee: payrun.enterpriseTotals.totalUIFEmployee,
      totalUIFEmployer: payrun.enterpriseTotals.totalUIFEmployer,
      totalLevies: payrun.enterpriseTotals.emp201.totalLevies
    });
  }

  /**
   * Apply Employment Tax Incentive (ETI) at company level
   * ETI reduces the total PAYE liability, not per-employee
  */
  applyETI(payrun) {
    const totals = payrun.enterpriseTotals;
    
    // Get total PAYE liability and total ETI credits
    const totalPAYE = totals.totalPAYE || 0;
    const totalETI = totals.totalETICredits || 0;
    
    // ETI can only reduce PAYE, not create a refund
    const utilizableETI = Math.min(totalETI, totalPAYE);
    const carriedForward = totalETI - utilizableETI;
    
    // Update enterprise totals
    totals.totalETIUtilized = Math.round(utilizableETI * 100) / 100;
    totals.totalETICarriedForward = Math.round(carriedForward * 100) / 100;
    
    // Reduce the actual PAYE payable
    totals.totalPAYE = Math.round((totalPAYE - utilizableETI) * 100) / 100;
    
    // Update EMP201 PAYE amount
    totals.emp201.totalPAYE = totals.totalPAYE;
    
    // Recalculate total levies
    totals.emp201.totalLevies = 
      totals.emp201.totalPAYE + 
      totals.emp201.totalUIF + 
      totals.emp201.totalSDL;
    
    // Update liabilities
    totals.liabilities.payeLiability = totals.totalPAYE;
    totals.liabilities.totalLiabilities = 
      totals.liabilities.payeLiability +
      totals.liabilities.uifLiability +
      totals.liabilities.sdlLiability +
      totals.liabilities.pensionLiability;
        
    return totals;
  }
  
  finalizeEnterpriseTotals(payrun) {
    const totals = payrun.enterpriseTotals;
    
    // Round all top-level values
    for (const key in totals) {
      if (typeof totals[key] === 'number') {
        totals[key] = Math.round(totals[key] * 100) / 100;
      }
    }
    
    // Round nested emp201
    if (totals.emp201) {
      for (const key in totals.emp201) {
        if (typeof totals.emp201[key] === 'number') {
          totals.emp201[key] = Math.round(totals.emp201[key] * 100) / 100;
        }
      }
    }
    
    // Round nested liabilities
    if (totals.liabilities) {
      for (const key in totals.liabilities) {
        if (typeof totals.liabilities[key] === 'number') {
          totals.liabilities[key] = Math.round(totals.liabilities[key] * 100) / 100;
        }
      }
    }
    
    console.log('Finalized enterpriseTotals:', {
      totalUIFEmployee: totals.totalUIFEmployee,
      totalUIFEmployer: totals.totalUIFEmployer,
      totalSDL: totals.totalSDL,
      totalLevies: totals.emp201?.totalLevies
    });
  }


  async calculateEmployeePayroll(empPayroll, payrun, options) {
    const employee = await this.getEmployeeData(empPayroll.employee, empPayroll.role);
    
    if (!employee) {
      throw new Error(`Employee not found: ${empPayroll.employee}`);
    }

    // Get date of birth for age calculations
    const dob = employee.personalDetails?.dateOfBirth || employee.dateOfBirth;
    let age = 30; // default
    if (dob) {
      try {
        const dobDate = this.safeParseDate(dob, new Date('1990-01-01'));
        age = differenceInYears(new Date(), dobDate);
      } catch (error) {
        console.warn(`Could not parse DOB for employee ${empPayroll.employee}:`, dob);
      }
    }

    let monthsEmployed = 0;
    const employmentDateRaw = employee.employmentDetails?.startDate || employee.createdAt || new Date();
    
    if (employmentDateRaw) {
      try {
        const employmentDate = this.safeParseDate(employmentDateRaw, new Date());
        monthsEmployed = differenceInYears(new Date(), employmentDate) * 12 + 
          (new Date().getMonth() - employmentDate.getMonth());
      } catch (error) {
        console.warn(`Could not parse employment date for employee ${empPayroll.employee}:`, employmentDateRaw);
      }
    } else {
      console.log(`No employment date found for employee ${empPayroll.employee}, using monthsEmployed=0`);
    }

    // Get basic salary - if earnings already exist, use the basic/stipend amount from there
    let basicSalary = 0;
    
    // Check if earnings already exist from controller
    if (empPayroll.earnings && empPayroll.earnings.length > 0) {
      // Find the main earning (stipend for learners, basic for users)
      const mainEarning = empPayroll.earnings.find(e => 
        e.type === 'basic' || e.type === 'stipend' || e.type === 'salary'
      );
      if (mainEarning) {
        basicSalary = mainEarning.amount;
        console.log(`Using existing earning: ${mainEarning.type} = ${basicSalary}`);
      }
    }
    
    // If no earnings found, calculate from employee data
    if (basicSalary === 0) {
      basicSalary = this.getBasicSalary(employee);
      console.log(`Calculated basic salary from employee data: ${basicSalary}`);
    }
  
    // Process timesheet data if available
    let timesheetEarnings = 0;
    let timesheetDeductions = 0;
    if (options.includeTimesheets && empPayroll.timesheets?.length > 0) {
      const timesheetCalc = this.processTimesheets(empPayroll.timesheets, basicSalary);
      timesheetEarnings = timesheetCalc.earnings;
      timesheetDeductions = timesheetCalc.deductions;
    }
  
    // Process leave impacts
    let leaveDeductions = 0;
    let leavePayouts = 0;
    if (options.includeLeave && empPayroll.leaveImpacts?.length > 0) {
      const leaveCalc = this.processLeaveImpacts(empPayroll.leaveImpacts, basicSalary);
      leaveDeductions = leaveCalc.deductions;
      leavePayouts = leaveCalc.payouts;
    }
  
    // Process overtime
    let overtimeEarnings = 0;
    if (options.includeOvertime && empPayroll.overtimeDetails?.length > 0) {
      overtimeEarnings = this.processOvertime(empPayroll.overtimeDetails);
    }
  
    // Calculate prorated basic salary
    const workingDays = payrun.payPeriod.actualWorkingDays || 21.67;
    const dailyRate = basicSalary / workingDays;
    const absentDays = empPayroll.timesheets?.reduce((sum, t) => sum + (t.absentDays || 0), 0) || 0;
    const proratedBasic = Math.max(0, basicSalary - (absentDays * dailyRate));
  
    // PRESERVE existing earnings instead of overwriting
    // Start with a clean array if none exists
    if (!empPayroll.earnings || empPayroll.earnings.length === 0) {
      empPayroll.earnings = [];
      
      // Add the main earning based on employee type
      if (employee.type === 'LEARNER') {
        empPayroll.earnings.push({
          type: 'stipend',
          amount: Math.round(proratedBasic * 100) / 100,
          description: `Monthly stipend (${workingDays - absentDays} days)`,
          source: 'system',
          taxable: true,
          pensionable: true,
          uifApplicable: true
        });
      } else {
        empPayroll.earnings.push({
          type: 'basic',
          amount: Math.round(proratedBasic * 100) / 100,
          description: `Basic salary (${workingDays - absentDays} days)`,
          source: 'system',
          taxable: true,
          pensionable: true,
          uifApplicable: true
        });
      }
    } else {
      // Update the existing main earning with prorated amount if needed
      const mainEarning = empPayroll.earnings.find(e => 
        e.type === 'basic' || e.type === 'stipend' || e.type === 'salary'
      );
      if (mainEarning && proratedBasic !== basicSalary) {
        mainEarning.amount = Math.round(proratedBasic * 100) / 100;
        mainEarning.description = `${mainEarning.type} (${workingDays - absentDays} days)`;
      }
    }
  
    // Add timesheet earnings if not already present
    if (timesheetEarnings > 0 && !empPayroll.earnings.some(e => e.source === 'timesheet')) {
      empPayroll.earnings.push({
        type: 'other',
        amount: timesheetEarnings,
        description: 'Timesheet adjustments',
        source: 'timesheet',
        taxable: true
      });
    }
  
    // Add overtime if not already present
    if (overtimeEarnings > 0 && !empPayroll.earnings.some(e => e.type === 'overtime')) {
      empPayroll.earnings.push({
        type: 'overtime',
        amount: overtimeEarnings,
        description: 'Overtime earnings',
        source: 'timesheet',
        taxable: true
      });
    }
  
    // Add leave payouts if not already present
    if (leavePayouts > 0 && !empPayroll.earnings.some(e => e.type === 'leave_payout')) {
      empPayroll.earnings.push({
        type: 'leave_payout',
        amount: leavePayouts,
        description: 'Leave encashment',
        source: 'leave',
        taxable: true
      });
    }
  
    // Calculate gross and taxable amounts
    const grossEarnings = empPayroll.earnings.reduce((sum, e) => sum + e.amount, 0);
    const taxableEarnings = empPayroll.earnings
      .filter(e => e.taxable !== false)
      .reduce((sum, e) => sum + e.amount, 0);
  
    // Calculate pensionable and UIF earnings
    const pensionableEarnings = empPayroll.earnings
      .filter(e => e.pensionable !== false)
      .reduce((sum, e) => sum + e.amount, 0);
    
    const uifEarnings = empPayroll.earnings
      .filter(e => e.uifApplicable !== false)
      .reduce((sum, e) => sum + e.amount, 0);
  
    // 8. Calculate ETI before tax
    let etiCalculation = null;
    if (options.includeETI) {

      const isSEZ = employee.employmentDetails?.isSEZ || false; 

      etiCalculation = this.calculateETI({
        monthlyRemuneration: grossEarnings,
        age,
        monthsEmployed,
        employeeId: empPayroll.employee,
        previousETI: empPayroll.previousETI || 0,
        isSEZ
      });
    }

    // 9. Calculate deductions
    
    // 9a. Pension/Provident Fund (typically 7.5% employee, 10% employer)
    // In calculateEmployeePayroll method, around line where pension is calculated:

    // 9a. Pension/Provident Fund (with on/off control)
    let pensionDeduction = 0;
    let employerPension = 0;
    let taxBenefit = 0;

    if (this.featureFlags.pension.enabled) {
      const pensionRate = employee.employmentDetails?.pensionRate || this.featureFlags.pension.employeeRate;
      pensionDeduction = pensionableEarnings * pensionRate;
      employerPension = pensionableEarnings * this.featureFlags.pension.employerRate;
      
      // Calculate tax benefit if pension is tax deductible
      if (this.featureFlags.pension.taxDeductible) {
        taxBenefit = Math.round(pensionDeduction * this.featureFlags.pension.maxDeductibleRate * 100) / 100;
      }
    
    } else {
      console.log(`Pension disabled for employee ${empPayroll.employee}, skipping...`);
    }

    // 9b. UIF
    const uifCalc = this.sarsTax.calculateUIF(uifEarnings); // Monthly
    const monthlyUIF = uifCalc.employee;

    // 9c. PAYE Tax Calculation (adjusted for ETI)
    const annualTaxable = taxableEarnings * 12; // Annualize
    const annualTax = this.sarsTax.calculateTax(annualTaxable, age);
    let monthlyPAYE = annualTax / 12;
    
    // Apply ETI credit against PAYE
    let etiUtilized = 0;
    let etiCarriedForward = 0;
    
    if (etiCalculation && etiCalculation.creditAmount > 0) {
      if (monthlyPAYE >= etiCalculation.creditAmount) {
        etiUtilized = etiCalculation.creditAmount;
        monthlyPAYE -= etiUtilized;
        etiCarriedForward = 0;
      } else {
        etiUtilized = monthlyPAYE;
        monthlyPAYE = 0;
        etiCarriedForward = etiCalculation.creditAmount - etiUtilized;
      }
    }

    // Store ETI calculation (but don't apply it yet - will be done at company level)
    if (etiCalculation) {
      empPayroll.etiCalculation = {
        ...etiCalculation,
        utilizedAmount: 0, // Start at 0, will be applied at company level
        carriedForward: etiCalculation.creditAmount, // All credit is available
        payeAfterETI: monthlyPAYE // Original PAYE without ETI
      };
    }

    // Build deductions array
    empPayroll.deductions = [
      {
        type: 'paye',
        amount: Math.round(monthlyPAYE * 100) / 100,
        description: `PAYE (${payrun.taxYear.assessmentYear})`,
        source: 'system',
        employerMatch: 0,
        originalTax: Math.round((annualTax / 12) * 100) / 100,
        etiReduction: Math.round(etiUtilized * 100) / 100
      },
      {
        type: 'uif',
        amount: Math.round(monthlyUIF * 100) / 100,
        description: 'UIF - Employee',
        source: 'system',
        employerMatch: Math.round(uifCalc.employer * 100) / 100
      },
    ];

    // ✅ Only add pension if enabled
    if (this.featureFlags.pension.enabled && pensionDeduction > 0) {
      empPayroll.deductions.push({
        type: 'pension',
        amount: Math.round(pensionDeduction * 100) / 100,
        description: 'Pension/Provident Fund',
        source: 'system',
        isPercentage: true,
        percentage: (employee.employmentDetails?.pensionRate || this.featureFlags.pension.employeeRate) * 100,
        employerMatch: Math.round(employerPension * 100) / 100,
        taxBenefit: Math.round(taxBenefit * 100) / 100
      });
    }

    // Add leave deductions
    if (leaveDeductions > 0) {
      empPayroll.deductions.push({
        type: 'other',
        amount: Math.round(leaveDeductions * 100) / 100,
        description: 'Unpaid leave deductions',
        source: 'leave'
      });
    }

    // Store ETI calculation
    if (etiCalculation) {
      empPayroll.etiCalculation = {
        ...etiCalculation,
        utilizedAmount: Math.round(etiUtilized * 100) / 100,
        carriedForward: Math.round(etiCarriedForward * 100) / 100,
        payeAfterETI: Math.round(monthlyPAYE * 100) / 100
      };
    }

    // 10. Store calculations
    empPayroll.calculations = {
      basicSalary,
      leaveDeductions,
      overtimeEarnings,
      allowances: 0,
      grossBeforeDeductions: grossEarnings,
      taxableIncome: taxableEarnings,
      pensionableEarnings,
      uifEarnings: uifEarnings / 12
    };

    // 11. Tax calculation details
    const taxBracket = this.getTaxBracket(annualTaxable);
    empPayroll.taxCalculation = {
      annualEquivalent: Math.round(annualTaxable * 100) / 100,
      taxableIncome: Math.round(taxableEarnings * 100) / 100,
      grossTax: Math.round(annualTax * 100) / 100,
      rebates: this.sarsTax.getRebates(age),
      netTax: Math.round(annualTax * 100) / 100,
      effectiveRate: annualTaxable > 0 ? (annualTax / annualTaxable) : 0,
      monthlyPAYE: Math.round(monthlyPAYE * 100) / 100,
      ytdEarnings: empPayroll.ytdEarnings || 0,
      ytdTax: empPayroll.ytdTax || 0,
      taxBracket
    };

    // Calculate SDL (Skills Development Levy)
    const annualPayroll = grossEarnings * 12;
    const sdl = this.sarsTax.calculateSDL(annualPayroll);

    // 12. Final totals
    const totalDeductions = empPayroll.deductions.reduce((sum, d) => sum + d.amount, 0);
    const totalEmployerContributions = empPayroll.deductions
      .reduce((sum, d) => sum + (d.employerMatch || 0), 0);

    empPayroll.totals = {
      gross: Math.round(grossEarnings * 100) / 100,
      taxable: Math.round(taxableEarnings * 100) / 100,
      deductions: Math.round(totalDeductions * 100) / 100,
      net: Math.round((grossEarnings - totalDeductions) * 100) / 100,
      employerContributions:  Math.round((totalEmployerContributions + sdl) * 100) / 100,
      employerRelief: Math.round(etiUtilized * 100) / 100,
      sdl: Math.round(sdl * 100) / 100,
      costToCompany: Math.round((grossEarnings + totalEmployerContributions + sdl) * 100) / 100
    };

    empPayroll.status = 'approved';
    empPayroll.calculatedAt = new Date();
  }

  calculateETI({ monthlyRemuneration, age, monthsEmployed, employeeId, previousETI, isSEZ = false }) {
    // Check eligibility with new rules
    const isEligible = this.checkETIEligibility({ 
      age, 
      monthsEmployed, 
      employeeId,
      monthlyRemuneration,
      isSEZ 
    });
    
    if (!isEligible.eligible) {
      return {
        isEligible: false,
        reason: isEligible.reason,
        creditAmount: 0
      };
    }
  
    // Determine multiplier based on employment duration
    let multiplier = 0;
    if (monthsEmployed < 12) {
      multiplier = this.etiConfig.first12MonthsMultiplier;
    } else if (monthsEmployed < 24) {
      multiplier = this.etiConfig.next12MonthsMultiplier;
    } else {
      return {
        isEligible: false,
        reason: 'ETI period exceeded (24 months)',
        creditAmount: 0
      };
    }
  
    // Calculate base ETI amount based on wage bracket
    let baseAmount = 0;
    for (const bracket of this.etiConfig.monthlyWageBrackets) {
      if (monthlyRemuneration >= bracket.min && 
          (bracket.max === 0 || monthlyRemuneration <= bracket.max)) {
        baseAmount = bracket.amount;
        break;
      }
    }
  
    // Apply multiplier
    const creditAmount = baseAmount * multiplier;
  
    return {
      isEligible: true,
      age,
      monthsEmployed,
      monthlyRemuneration: Math.round(monthlyRemuneration * 100) / 100,
      baseAmount: Math.round(baseAmount * 100) / 100,
      multiplier,
      creditAmount: Math.round(creditAmount * 100) / 100,
      wageBracket: this.getETIWageBracket(monthlyRemuneration),
      isSEZ
    };
  }
  
  checkETIEligibility({ age, monthsEmployed, employeeId, monthlyRemuneration, isSEZ = false }) {
    // Age check (waived for SEZ)
    if (!isSEZ) {
      if (age < this.etiConfig.minAge || age > this.etiConfig.maxAge) {
        return { eligible: false, reason: `Age ${age} not in ETI range (18-29)` };
      }
    }
  
    // Minimum wage check (must earn at least minimum wage)
    const monthlyMinimum = this.etiConfig.minimumMonthlyWage;
    if (monthlyRemuneration < monthlyMinimum) {
      return { 
        eligible: false, 
        reason: `Monthly wage R${monthlyRemuneration} below minimum wage (R${monthlyMinimum})` 
      };
    }
  
    // Maximum wage check (must be below R7,500)
    if (monthlyRemuneration >= 7500) {
      return { 
        eligible: false, 
        reason: `Monthly wage R${monthlyRemuneration} exceeds R7,500 ETI limit` 
      };
    }
  
    // Employment duration check
    if (monthsEmployed >= this.etiConfig.maxMonthsClaimable) {
      return { eligible: false, reason: 'ETI period exceeded (24 months)' };
    }
  
    // Valid ID check (must have valid South African ID or asylum seeker permit)
    // This would typically check against Home Affairs data
    // For now, assume valid if employee exists
  
    return { eligible: true };
  }

  getETIWageBracket(monthlyRemuneration) {
    for (const bracket of this.etiConfig.monthlyWageBrackets) {
      if (monthlyRemuneration >= bracket.min && 
          (bracket.max === 0 || monthlyRemuneration <= bracket.max)) {
        return bracket;
      }
    }
    return this.etiConfig.monthlyWageBrackets[this.etiConfig.monthlyWageBrackets.length - 1];
  }

  async getEmployeeData(employeeId, role) {
    const model = role === 'Learner' ? 'Learner' : 'User';
    const mongoose = require('mongoose');
    return await mongoose.model(model).findById(employeeId)
      .select('firstName lastName learnerName surname employmentDetails personalDetails dateOfBirth type createdAt');
  }

  getBasicSalary(employee) {
    if (!employee) return 0;
        
    if (employee.type === 'LEARNER') {
      const stipend = employee.employmentDetails?.stipendAmount || 
                      employee.stipendAmount || 
                      0;
      return stipend;
    }
    
    // For regular users - basic salary
    const salary = employee.employmentDetails?.salary || 
                   employee.salary || 
                   0;
    return salary;
  }

  processTimesheets(timesheets, basicSalary) {
    // Check if timesheet integration is enabled
    if (!this.featureFlags.timesheets.enabled) {
      return { earnings: 0, deductions: 0 };
    }
    
    let earnings = 0;
    let deductions = 0;
    const hourlyRate = basicSalary / 173.33; // Standard monthly hours
    const dailyRate = basicSalary / 21.67;
  
    for (const ts of timesheets) {
      // Skip unapproved timesheets if requireApproval is true
      if (this.featureFlags.timesheets.requireApproval && !ts.isApproved) {
        console.log('Skipping unapproved timesheet:', ts.timesheetId);
        continue;
      }
      
      // Process overtime from timesheet
      if (ts.overtimeHours > 0 && this.featureFlags.overtime.enabled) {
        const overtimeAmount = ts.overtimeDetails?.reduce((sum, o) => {
          // Use configured overtime rates
          let rate = o.rate;
          if (o.type === 'holiday' && this.featureFlags.timesheets.publicHolidayRate) {
            rate = this.featureFlags.timesheets.publicHolidayRate;
          } else if (o.type === 'weekend' && this.featureFlags.timesheets.weekendRate) {
            rate = this.featureFlags.timesheets.weekendRate;
          }
          return sum + (o.hours * hourlyRate * rate);
        }, 0) || 0;
        earnings += overtimeAmount;
      }
  
      // Absenteeism deductions (only if leave integration is disabled or not covered by leave)
      if (ts.absentDays > 0) {
        deductions += ts.absentDays * dailyRate;
      }
    }
  
    return { earnings, deductions };
  }

  processLeaveImpacts(leaveImpacts, basicSalary) {
    // Check if leave integration is enabled
    if (!this.featureFlags.leave.enabled) {
      return { deductions: 0, payouts: 0 };
    }
    
    let deductions = 0;
    let payouts = 0;
    const dailyRate = basicSalary / 21.67;
  
    for (const leave of leaveImpacts) {
      // Skip unapproved leave if requireApproval is true
      if (!leave.isApproved) {
        console.log('Skipping unapproved leave:', leave.leaveId);
        continue;
      }
      
      // Check if leave type is unpaid
      if (this.featureFlags.leave.unpaidLeaveTypes.includes(leave.leaveType)) {
        deductions += leave.daysTaken * dailyRate;
      }
      
      // Check if leave would exceed balance (warning only)
      if (leave.wouldExceedBalance) {
        console.warn(`Warning: Leave would exceed balance for employee, leave type: ${leave.leaveType}`);
      }
    }
  
    return { deductions, payouts };
  }

  processOvertime(overtimeDetails) {
    // Check if overtime integration is enabled
    if (!this.featureFlags.overtime.enabled) {
      return 0;
    }
    
    return overtimeDetails.reduce((sum, o) => {
      // Skip unapproved overtime if requireApproval is true
      if (this.featureFlags.overtime.requireApproval && !o.isApproved) {
        return sum;
      }
      return sum + (o.amount || 0);
    }, 0);
  }

  getTaxBracket(annualIncome) {
    const brackets = this.sarsTax.getTaxBrackets();
    return brackets.find(b => annualIncome >= b.min && annualIncome <= b.max) || 
           brackets[brackets.length - 1];
  }

  /**
   * Generate EMP501 reconciliation data with ETI
   */
  generateEMP501(payruns) {
    const certificates = [];
    const etiSummary = {
      totalETICredits: 0,
      totalETIUtilized: 0,
      totalEmployeesClaimed: 0
    };
    
    for (const payrun of payruns) {
      for (const emp of payrun.employees) {
        if (emp.status === 'held') continue;
        
        const employee = emp.employee;
        
        const certificate = {
          taxYear: payrun.taxYear.assessmentYear,
          employeeId: employee._id,
          employeeNumber: employee.employeeNumber,
          firstName: employee.firstName || employee.learnerName,
          lastName: employee.lastName || employee.surname,
          idNumber: employee.identityNumber || employee.idNumber,
          
          // Income
          totalIncome: emp.totals.gross,
          taxableIncome: emp.totals.taxable,
          
          // Deductions
          paye: emp.deductions.find(d => d.type === 'paye')?.amount || 0,
          uif: emp.deductions.find(d => d.type === 'uif')?.amount || 0,
          
          // Employer contributions
          pension: emp.deductions.find(d => d.type === 'pension')?.employerMatch || 0,
          uifEmployer: emp.deductions.find(d => d.type === 'uif')?.employerMatch || 0,
          
          // ETI Information
          eti: emp.etiCalculation ? {
            creditAmount: emp.etiCalculation.creditAmount,
            utilizedAmount: emp.etiCalculation.utilizedAmount,
            carriedForward: emp.etiCalculation.carriedForward,
            isEligible: emp.etiCalculation.isEligible,
            monthsEmployed: emp.etiCalculation.monthsEmployed
          } : null,
          
          // Periods
          periods: [{
            startDate: payrun.payPeriod.startDate,
            endDate: payrun.payPeriod.endDate,
            income: emp.totals.gross,
            tax: emp.deductions.find(d => d.type === 'paye')?.amount || 0,
            etiCredit: emp.etiCalculation?.creditAmount || 0
          }]
        };
        
        certificates.push(certificate);
        
        // Accumulate ETI summary
        if (emp.etiCalculation?.creditAmount > 0) {
          etiSummary.totalETICredits += emp.etiCalculation.creditAmount;
          etiSummary.totalETIUtilized += emp.etiCalculation.utilizedAmount || 0;
          etiSummary.totalEmployeesClaimed++;
        }
      }
    }
    
    return {
      taxYear: payruns[0]?.taxYear?.assessmentYear,
      certificates,
      summary: {
        totalEmployees: certificates.length,
        totalIncome: certificates.reduce((sum, c) => sum + c.totalIncome, 0),
        totalPAYE: certificates.reduce((sum, c) => sum + c.paye, 0),
        totalUIF: certificates.reduce((sum, c) => sum + c.uif, 0),
        totalEmployerUIF: certificates.reduce((sum, c) => sum + c.uifEmployer, 0),
        totalPension: certificates.reduce((sum, c) => sum + c.pension, 0),
        eti: {
          totalCredits: Math.round(etiSummary.totalETICredits * 100) / 100,
          totalUtilized: Math.round(etiSummary.totalETIUtilized * 100) / 100,
          totalEmployees: etiSummary.totalEmployeesClaimed
        }
      }
    };
  }

  /**
   * Generate EMP201 monthly return data
   */
  generateEMP201(payrun) {
    const totals = payrun.enterpriseTotals;
    
    return {
      taxYear: payrun.taxYear.assessmentYear,
      taxMonth: format(new Date(payrun.payPeriod.endDate), 'yyyy-MM'),
      period: {
        startDate: payrun.payPeriod.startDate,
        endDate: payrun.payPeriod.endDate
      },
      
      // Employer Information
      employer: {
        name: payrun.company?.name,
        registrationNumber: payrun.company?.payeReference,
        uifNumber: payrun.company?.uifReference,
        sdlNumber: payrun.company?.sdlReference
      },
      
      // Employee Counts
      employeeCounts: {
        totalEmployees: totals.employeeCount,
        etiEligible: totals.etiEligibleCount,
        etiClaimed: totals.etiClaimedCount
      },
      
      // Payroll Totals
      payroll: {
        totalGross: totals.totalGrossEarnings,
        totalTaxable: totals.totalTaxableIncome,
        totalNet: totals.totalNetPay
      },
      
      // Tax Components
      taxes: {
        paye: {
          grossPAYE: totals.totalPAYE + totals.totalETIUtilized, // Before ETI
          etiCredit: totals.totalETIUtilized,
          netPAYE: totals.totalPAYE
        },
        uif: {
          employee: totals.totalUIFEmployee,
          employer: totals.totalUIFEmployer,
          total: totals.emp201.totalUIF
        },
        sdl: {
          leviableAmount: totals.totalGrossEarnings,
          rate: this.sdlConfig.rate,
          amount: totals.totalSDL
        }
      },
      
      // Total Liability (Amount payable to SARS)
      totalLiability: {
        paye: totals.totalPAYE,
        uif: totals.emp201.totalUIF,
        sdl: totals.totalSDL,
        total: totals.emp201.totalLevies
      },
      
      // Payment Reference
      paymentReference: this.generatePaymentReference(payrun),
      
      // Due Date (7th of next month)
      dueDate: this.calculateDueDate(payrun.payPeriod.endDate),
      
      generatedAt: new Date()
    };
  }

  generatePaymentReference(payrun) {
    const period = format(new Date(payrun.payPeriod.endDate), 'yyyyMM');
    const payeRef = payrun.company?.payeReference?.replace(/\D/g, '') || '0000000000';
    return `${payeRef}${period}`;
  }

  calculateDueDate(periodEndDate) {
    const endDate = new Date(periodEndDate);
    const dueDate = new Date(endDate.getFullYear(), endDate.getMonth() + 1, 7);
    return dueDate;
  }

  /**
   * Generate comprehensive payroll summary report
   */
  generatePayrollSummary(payrun) {
    const totals = payrun.enterpriseTotals;
    
    return {
      reportType: 'Enterprise Payroll Summary',
      generatedAt: new Date(),
      period: {
        start: payrun.payPeriod.startDate,
        end: payrun.payPeriod.endDate,
        workingDays: payrun.payPeriod.actualWorkingDays
      },
      
      company: payrun.company,
      
      summary: {
        totalEmployees: totals.employeeCount,
        successfulCalculations: payrun.employees.filter(e => e.status === 'calculated').length,
        heldCalculations: payrun.employees.filter(e => e.status === 'held').length
      },
      
      earnings: {
        basicSalary: totals.totalBasicSalary,
        overtime: totals.totalOvertime,
        leavePayouts: totals.totalLeavePayouts,
        allowances: totals.totalAllowances,
        other: totals.totalOtherEarnings,
        grossTotal: totals.totalGrossEarnings
      },
      
      deductions: {
        paye: totals.totalPAYE,
        uifEmployee: totals.totalUIFEmployee,
        pensionEmployee: totals.totalPensionEmployee,
        other: totals.totalOtherDeductions,
        total: totals.totalDeductions
      },
      
      employerCosts: {
        pension: totals.totalPensionEmployer,
        uif: totals.totalUIFEmployer,
        sdl: totals.totalSDL,
        etiCredit: totals.totalETIUtilized,
        totalContributions: totals.totalEmployerContributions,
        costToCompany: totals.totalCostToCompany
      },
      
      eti: {
        eligibleEmployees: totals.etiEligibleCount,
        claimedEmployees: totals.etiClaimedCount,
        totalCredits: totals.totalETICredits,
        utilized: totals.totalETIUtilized,
        carriedForward: totals.totalETICarriedForward
      },
      
      liabilities: totals.liabilities,
      
      emp201: totals.emp201,
      
      netPay: totals.totalNetPay
    };
  }
}

module.exports = EnterprisePayrollCalculator;