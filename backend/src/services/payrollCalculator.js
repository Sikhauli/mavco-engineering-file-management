// services/payrollCalculator.js
class PayrollCalculator {
    static calculateDeductions(salary, companySettings, previousCalculation = null) {
      const deductions = {
        healthInsurance: 0,
        retirementFund: 0,
        uif: 0,
        sdl: 0,
        medicalAid: 0,
        totalDeductions: 0,
        calculationMetadata: {
          usedDeductions: []
        }
      };
  
      // Calculate UIF (Unemployment Insurance Fund)
      if (companySettings.taxSettings.uifEnabled) {
        deductions.uif = salary * (companySettings.taxSettings.uifRate / 100);
        deductions.calculationMetadata.usedDeductions.push('uif');
      }
  
      // Calculate SDL (Skills Development Levy)
      if (companySettings.taxSettings.sdlEnabled) {
        deductions.sdl = salary * (companySettings.taxSettings.sdlRate / 100);
        deductions.calculationMetadata.usedDeductions.push('sdl');
      }
  
      // Calculate Retirement Fund contribution
      if (companySettings.deductionsSettings.retirementEnabled) {
        deductions.retirementFund = salary * (companySettings.deductionsSettings.retirementContribution / 100);
        deductions.calculationMetadata.usedDeductions.push('retirementFund');
      }
  
      // Calculate Medical Aid contribution
      if (companySettings.deductionsSettings.medicalAidEnabled) {
        deductions.medicalAid = salary * (companySettings.deductionsSettings.medicalAidContribution / 100);
        deductions.calculationMetadata.usedDeductions.push('medicalAid');
      }
  
      // Calculate total deductions
      deductions.totalDeductions = Object.values(deductions).reduce((sum, value) => {
        if (typeof value === 'number') return sum + value;
        return sum;
      }, 0);
  
      // Check if any previously disabled deductions are now enabled
      if (previousCalculation) {
        const newlyEnabledDeductions = this.getNewlyEnabledDeductions(
          companySettings, 
          previousCalculation.calculationMetadata
        );
        
        if (newlyEnabledDeductions.length > 0) {
          deductions.calculationMetadata.newlyEnabledDeductions = newlyEnabledDeductions;
        }
      }
  
      return deductions;
    }
  
    static getNewlyEnabledDeductions(currentSettings, previousMetadata) {
      const newlyEnabled = [];
      
      if (currentSettings.taxSettings.uifEnabled && 
          !previousMetadata?.usedDeductions?.includes('uif')) {
        newlyEnabled.push('uif');
      }
      
      if (currentSettings.taxSettings.sdlEnabled && 
          !previousMetadata?.usedDeductions?.includes('sdl')) {
        newlyEnabled.push('sdl');
      }
      
      if (currentSettings.deductionsSettings.retirementEnabled && 
          !previousMetadata?.usedDeductions?.includes('retirementFund')) {
        newlyEnabled.push('retirementFund');
      }
      
      if (currentSettings.deductionsSettings.medicalAidEnabled && 
          !previousMetadata?.usedDeductions?.includes('medicalAid')) {
        newlyEnabled.push('medicalAid');
      }
      
      return newlyEnabled;
    }
  
    static calculateNetSalary(salary, deductions) {
      return salary - deductions.totalDeductions;
    }
  
    static calculatePayroll(salary, companySettings, previousCalculation = null) {
      const deductions = this.calculateDeductions(salary, companySettings, previousCalculation);
      const netSalary = this.calculateNetSalary(salary, deductions);
  
      return {
        grossSalary: salary,
        deductions,
        netSalary,
        calculationDate: new Date(),
        requiresRecalculation: deductions.calculationMetadata.newlyEnabledDeductions?.length > 0
      };
    }
  }
  
  module.exports = PayrollCalculator;
