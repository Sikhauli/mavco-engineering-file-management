const { body, param, query } = require('express-validator');

const validateCompany = [
  body('name')
    .notEmpty()
    .withMessage('Company name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Company name must be between 2 and 100 characters'),
  
  body('legalName')
    .notEmpty()
    .withMessage('Legal name is required'),
  
  body('taxNumber')
    .notEmpty()
    .withMessage('Tax number is required')
    .isLength({ min: 5 })
    .withMessage('Tax number must be at least 5 characters'),
  
  body('country')
    .notEmpty()
    .withMessage('Country is required')
    .isLength({ min: 2, max: 3 })
    .withMessage('Country code must be 2-3 characters'),
  
  body('payrollSettings.payFrequency')
    .optional()
    .isIn(['weekly', 'bi-weekly', 'monthly'])
    .withMessage('Invalid pay frequency'),
  
  body('payrollSettings.payDay')
    .optional()
    .isInt({ min: 1, max: 31 })
    .withMessage('Pay day must be between 1 and 31')
];

const validateRiskSettings = [
  body('fraudDetection.enabled')
    .optional()
    .isBoolean()
    .withMessage('Enabled must be a boolean'),
  
  body('fraudDetection.riskThreshold')
    .optional()
    .isFloat({ min: 0.1, max: 1.0 })
    .withMessage('Risk threshold must be between 0.1 and 1.0'),
  
  body('fraudDetection.maxDailyAmount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Max daily amount must be a positive number'),
  
  body('fraudDetection.allowForeignIP')
    .optional()
    .isBoolean()
    .withMessage('Allow foreign IP must be a boolean')
];

const validateCompanyQuery = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  
  query('riskLevel')
    .optional()
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Invalid risk level')
];

module.exports = {
  validateCompany,
  validateRiskSettings,
  validateCompanyQuery
};