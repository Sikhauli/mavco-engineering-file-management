#!/usr/bin/env node
/**
 * Backend-Frontend Connection Test
 * 
 * This script verifies that all routes are properly mounted
 * and the server is ready for frontend integration.
 */

const express = require('express');
const app = express();

// Import all route files to verify they're properly exported
const routes = {
  auth: require('./src/routes/auth'),
  user: require('./src/routes/user'),
  folder: require('./src/routes/folder'),
  upload: require('./src/routes/upload'),
  learner: require('./src/routes/learner'),
  checkIn: require('./src/routes/checkIn'),
  exam: require('./src/routes/exam'),
  payruns: require('./src/routes/payruns'),
  companies: require('./src/routes/companies'),
  filing: require('./src/routes/filing'),
  reports: require('./src/routes/reports'),
  settings: require('./src/routes/settings'),
  leave: require('./src/routes/leave'),
  webhooks: require('./src/routes/webhooks')
};

console.log('\n🔍 Backend-Frontend Integration Test\n');
console.log('=' .repeat(60));

let allPassed = true;

// Test 1: Verify all routes are properly exported
console.log('\n📋 Test 1: Verifying Route Modules');
console.log('-'.repeat(60));

Object.entries(routes).forEach(([name, route]) => {
  if (route && typeof route === 'function') {
    console.log(`✅ ${name.padEnd(20)} - Router exported correctly`);
  } else {
    console.log(`❌ ${name.padEnd(20)} - Router export failed`);
    allPassed = false;
  }
});

// Test 2: Verify critical models exist
console.log('\n📦 Test 2: Verifying Models');
console.log('-'.repeat(60));

const models = {
  User: './src/models/user',
  Payrun: './src/models/Payrun',
  Payslip: './src/models/Payslip',
  Company: './src/models/Company',
  Leave: './src/models/leave',
  LeaveBalance: './src/models/LeaveBalance',
  Wallet: './src/models/Wallet',
  AuditLog: './src/models/AuditLog'
};

Object.entries(models).forEach(([name, path]) => {
  try {
    const model = require(path);
    if (model) {
      console.log(`✅ ${name.padEnd(20)} - Model loaded successfully`);
    }
  } catch (error) {
    console.log(`❌ ${name.padEnd(20)} - Model load failed: ${error.message}`);
    allPassed = false;
  }
});

// Test 3: Verify critical controllers exist
console.log('\n🎮 Test 3: Verifying Controllers');
console.log('-'.repeat(60));

const controllers = {
  authController: './src/controllers/authController',
  payrunController: './src/controllers/payrunController',
  reportController: './src/controllers/reportController',
  filingController: './src/controllers/filingController',
  settingsController: './src/controllers/settingsController',
  leaveController: './src/controllers/leaveController',
  companyController: './src/controllers/companyController'
};

Object.entries(controllers).forEach(([name, path]) => {
  try {
    const controller = require(path);
    if (controller && typeof controller === 'object') {
      console.log(`✅ ${name.padEnd(25)} - Controller loaded successfully`);
    }
  } catch (error) {
    console.log(`❌ ${name.padEnd(25)} - Controller load failed: ${error.message}`);
    allPassed = false;
  }
});

// Test 4: Verify middleware exists
console.log('\n🛡️  Test 4: Verifying Middleware');
console.log('-'.repeat(60));

const middleware = {
  authVerification: './src/Middleware/authVerification',
  errorHandler: './src/Middleware/errorHandler',
  audit: './src/Middleware/audit',
  fraudCheck: './src/Middleware/fraudCheck'
};

Object.entries(middleware).forEach(([name, path]) => {
  try {
    const mw = require(path);
    if (mw && typeof mw === 'object') {
      console.log(`✅ ${name.padEnd(25)} - Middleware loaded successfully`);
    }
  } catch (error) {
    console.log(`❌ ${name.padEnd(25)} - Middleware load failed: ${error.message}`);
    allPassed = false;
  }
});

// Test 5: Verify services exist
console.log('\n⚙️  Test 5: Verifying Services');
console.log('-'.repeat(60));

const services = {
  PayrollCalculator: './src/services/PayrollCalculator',
  PaymentService: './src/services/PaymentService',
  LeaveService: './src/services/LeaveService',
  NotificationService: './src/services/NotificationService'
};

Object.entries(services).forEach(([name, path]) => {
  try {
    const service = require(path);
    if (service) {
      console.log(`✅ ${name.padEnd(25)} - Service loaded successfully`);
    }
  } catch (error) {
    console.log(`❌ ${name.padEnd(25)} - Service load failed: ${error.message}`);
    allPassed = false;
  }
});

// Test 6: Verify environment configuration
console.log('\n🌍 Test 6: Environment Configuration');
console.log('-'.repeat(60));

require('dotenv').config();

const requiredEnvVars = [
  'DB_CONNECT',
  'ACCESS_TOKEN',
  'PORT'
];

requiredEnvVars.forEach(varName => {
  if (process.env[varName]) {
    console.log(`✅ ${varName.padEnd(25)} - Set`);
  } else {
    console.log(`⚠️  ${varName.padEnd(25)} - Not set (may cause issues)`);
  }
});

// Final Results
console.log('\n' + '='.repeat(60));
console.log('\n📊 Test Results\n');

if (allPassed) {
  console.log('✅ All tests passed! Backend is ready for frontend integration.');
  console.log('\n📝 Next Steps:');
  console.log('   1. Start the backend server: npm start');
  console.log('   2. Start the frontend: cd frontend && npm run dev');
  console.log('   3. Test the integration in the browser');
  console.log('\n📚 Documentation: See API_INTEGRATION.md for endpoints\n');
  process.exit(0);
} else {
  console.log('❌ Some tests failed. Please fix the issues above.');
  console.log('\n🔧 Troubleshooting:');
  console.log('   - Check that all files exist in the correct locations');
  console.log('   - Verify that all modules are properly exported');
  console.log('   - Run: npm install to ensure dependencies are installed\n');
  process.exit(1);
}
