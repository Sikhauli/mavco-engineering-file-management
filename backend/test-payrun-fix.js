const mongoose = require('mongoose');
const Payrun = require('./src/models/Payrun');
const User = require('./src/models/user');
const Learner = require('./src/models/learner');
const PayrollCalculator = require('./src/services/PayrollCalculator');

// Test data
const testUser = {
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@test.com',
  employeeNumber: 'EMP001',
  status: 'ACTIVE',
  type: 'EMPLOYEE',
  password: 'password123',
  employmentDetails: {
    salary: 15000,
    salaryType: 'monthly',
    department: 'HR'
  }
};

const testLearner = {
  learnerName: 'Jane',
  surname: 'Smith',
  email: 'jane.smith@test.com',
  status: 'ACTIVE',
  type: 'LEARNER',
  password: 'password123',
  employmentDetails: {
    stipendAmount: 3000,
    stipendType: 'monthly'
  }
};

async function testPayrunCalculation() {
  try {
    // Connect to MongoDB (adjust connection string as needed)
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/test-payrun');
    console.log('Connected to MongoDB');

    // Clean up any existing test data
    await User.deleteMany({ email: { $in: [testUser.email, testLearner.email] } });
    await Learner.deleteMany({ email: { $in: [testUser.email, testLearner.email] } });
    await Payrun.deleteMany({ name: 'Test Payrun' });

    // Create test users
    const user = new User(testUser);
    const learner = new Learner(testLearner);
    await user.save();
    await learner.save();
    console.log('Created test users:', { userId: user._id, learnerId: learner._id });

    // Create a test payrun
    const payrun = new Payrun({
      name: 'Test Payrun',
      frequency: 'monthly',
      payPeriod: {
        startDate: new Date('2025-01-01'),
        endDate: new Date('2025-01-31'),
        payDate: new Date('2025-01-31')
      },
      employees: [
        {
          role: 'User',
          employee: user._id,
          earnings: [],
          deductions: [],
          totals: { gross: 0, deductions: 0, net: 0, employerContributions: 0, employerRelief: 0 }
        },
        {
          role: 'Learner',
          employee: learner._id,
          earnings: [],
          deductions: [],
          totals: { gross: 0, deductions: 0, net: 0, employerContributions: 0, employerRelief: 0 }
        }
      ],
      createdBy: user._id
    });

    await payrun.save();
    console.log('Created test payrun:', payrun._id);

    // Populate the payrun with employee data
    const populatedPayrun = await Payrun.findById(payrun._id)
      .populate('employees.employee', 'firstName lastName learnerName surname employmentDetails');

    console.log('Populated payrun employees:');
    populatedPayrun.employees.forEach((emp, index) => {
      console.log(`Employee ${index + 1}:`, {
        role: emp.role,
        name: emp.employee?.firstName || emp.employee?.learnerName,
        surname: emp.employee?.lastName || emp.employee?.surname,
        salary: emp.employee?.employmentDetails?.salary,
        stipend: emp.employee?.employmentDetails?.stipendAmount
      });
    });

    // Test the PayrollCalculator
    const calculator = new PayrollCalculator();
    const calculatedPayrun = await calculator.calculatePayrun(populatedPayrun);

    console.log('\nCalculated payrun results:');
    console.log('Total Gross:', calculatedPayrun.totals.totalGross);
    console.log('Total Deductions:', calculatedPayrun.totals.totalDeductions);
    console.log('Total Net:', calculatedPayrun.totals.totalNet);
    console.log('Employee Count:', calculatedPayrun.totals.employeeCount);

    console.log('\nIndividual employee calculations:');
    calculatedPayrun.employees.forEach((emp, index) => {
      console.log(`Employee ${index + 1} (${emp.role}):`, {
        gross: emp.totals.gross,
        deductions: emp.totals.deductions,
        net: emp.totals.net,
        earnings: emp.earnings.map(e => ({ type: e.type, amount: e.amount, description: e.description }))
      });
    });

    // Verify the fix worked
    const hasUserSalary = calculatedPayrun.employees.some(emp => 
      emp.role === 'User' && emp.earnings.some(e => e.type === 'basic' && e.amount === 15000)
    );
    const hasLearnerStipend = calculatedPayrun.employees.some(emp => 
      emp.role === 'Learner' && emp.earnings.some(e => e.type === 'stipend' && e.amount === 3000)
    );

    if (hasUserSalary && hasLearnerStipend) {
      console.log('\n✅ SUCCESS: Payrun calculations are working correctly!');
      console.log('- User salary was properly added as basic earning');
      console.log('- Learner stipend was properly added as stipend earning');
    } else {
      console.log('\n❌ FAILURE: Payrun calculations are not working correctly');
      console.log('- User salary found:', hasUserSalary);
      console.log('- Learner stipend found:', hasLearnerStipend);
    }

  } catch (error) {
    console.error('Test failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run the test
testPayrunCalculation();