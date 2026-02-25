const mongoose = require('mongoose');
const Payrun = require("../models/Payrun");
const Company = require("../models/Company");
const User = require("../models/user");
const Learner = require("../models/learner");
const Payslip = require("../models/Payslip");
const PayrollCalculator = require("../services/PayrollCalculator");
const PaymentService = require("../services/PaymentService");
const AuditLog = require("../models/AuditLog");

const EMP_POPULATE_SELECT = 'firstName lastName learnerName surname employeeNumber type employmentDetails personalDetails department';

async function ensureEmployeesPopulated(payrun) {
  if (!payrun) return payrun;
  const needsFallback = Array.isArray(payrun.employees) && payrun.employees.some(e => !e?.employee || typeof e.employee === 'string' || e.employee?._id == null);
  if (needsFallback) {
    await payrun.populate({ path: 'employees.employee', select: EMP_POPULATE_SELECT, model: 'User' });
    await payrun.populate({ path: 'employees.employee', select: EMP_POPULATE_SELECT, model: 'Learner' });
  }
  return payrun;
}

async function manualPopulateEmployees(payrun) {
  if (!payrun || !Array.isArray(payrun.employees)) return payrun;

  const userIds = [];
  const learnerIds = [];
  for (const emp of payrun.employees) {
    const isPopulated = emp?.employee && typeof emp.employee === 'object' && emp.employee._id;
    if (isPopulated) continue;
    if (!emp?.employee) continue;
    const idStr = emp.employee.toString();
    if (emp.role === 'User') userIds.push(idStr);
    else if (emp.role === 'Learner') learnerIds.push(idStr);
    else {
      // Unknown role: try both collections
      userIds.push(idStr);
      learnerIds.push(idStr);
    }
  }

  if (userIds.length === 0 && learnerIds.length === 0) return payrun;

  const [users, learners] = await Promise.all([
    User.find({ _id: { $in: userIds } }).select(EMP_POPULATE_SELECT),
    Learner.find({ _id: { $in: learnerIds } }).select(EMP_POPULATE_SELECT),
  ]);
  const userMap = new Map(users.map(u => [u._id.toString(), u]));
  const learnerMap = new Map(learners.map(l => [l._id.toString(), l]));

  for (const emp of payrun.employees) {
    const isPopulated = emp?.employee && typeof emp.employee === 'object' && emp.employee._id;
    if (isPopulated) continue;
    const idStr = emp?.employee?.toString?.() || null;
    if (!idStr) continue;
    if (emp.role === 'User' && userMap.has(idStr)) {
      emp.employee = userMap.get(idStr);
    } else if (emp.role === 'Learner' && learnerMap.has(idStr)) {
      emp.employee = learnerMap.get(idStr);
    }
  }
  return payrun;
}

const getPayruns = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, year, month } = req.query;
    const query = {  };
    
    if (status) {
      query.status = status;
    }
    
    if (year) {
      query['payPeriod.startDate'] = {
        $gte: new Date(`${year}-01-01`),
        $lte: new Date(`${year}-12-31`)
      };
    }
    
    if (month) {
      const startDate = new Date(month);
      const endDate = new Date(startDate);
      endDate.setMonth(endDate.getMonth() + 1);
      
      query['payPeriod.startDate'] = {
        $gte: startDate,
        $lt: endDate
      };
    }

    let payruns = await Payrun.find(query)
      .populate('processedBy', 'profile firstName lastName')
      .populate('approvedBy', 'profile firstName lastName')
      .populate({ path: 'employees.employee', select: EMP_POPULATE_SELECT })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Fallback populate for any unresolved refs (mixed User/Learner)
    payruns = await Promise.all(
      payruns.map(async (pr) => {
        await ensureEmployeesPopulated(pr);
        await manualPopulateEmployees(pr);
        return pr;
      })
    );

    const total = await Payrun.countDocuments(query);

    res.json({
      payruns,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getPayrun = async (req, res) => {
  try {
    let payrun = await Payrun.findById(req.params.id)
      .populate('company')
      .populate('processedBy', 'profile firstName lastName')
      .populate('approvedBy', 'profile firstName lastName')
      .populate({
        path: 'employees.employee',
        select: EMP_POPULATE_SELECT
      });

    if (!payrun) {
      return res.status(404).json({ message: 'Payrun not found' });
    }

    // Ensure employees are populated even if refPath fails
    await ensureEmployeesPopulated(payrun);
    await manualPopulateEmployees(payrun);

    res.json({ payrun });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const createPayrun = async (req, res) => {
 
  try {
    const { name, payPeriod, employeeIds, frequency = 'monthly', payDay } = req.body;
    const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

     // Fetch company
     const user = await User.findById(req.user._id);
     if (!user) {
       return res.status(404).json({ message: 'User not found' });
     }

    // Validate input
    if (!Array.isArray(employeeIds) || employeeIds.length === 0) {
      return res.status(400).json({ message: 'employeeIds must be a non-empty array' });
    }

    if (!name || !payPeriod?.startDate || !payPeriod?.endDate) {
      return res.status(400).json({ message: 'name and payPeriod (startDate, endDate) are required' });
    }

    // Calculate payday based on frequency and payDay configuration
    let calculatedPayDate = payPeriod?.payDate;
    if (!calculatedPayDate) {
      calculatedPayDate = Payrun.calculatePayday(payPeriod.startDate, frequency, payDay);
      if (!calculatedPayDate) {
        return res.status(400).json({ message: 'Invalid frequency or start date for payday calculation' });
      }
    }

    // Validate payday based on frequency
    const startDate = new Date(payPeriod.startDate);
    const payDate = new Date(calculatedPayDate);
    let resolvedPayDay;

    if (frequency === 'weekly' || frequency === 'biweekly') {

        const dayOfWeek = payDate.getDay();
        // Save weekday name (Monday–Friday)
        resolvedPayDay = WEEKDAYS[dayOfWeek];
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        return res.status(400).json({ 
          message: `For ${frequency} frequency, payday must be Monday to Friday` 
        });
      } else {
        // Monthly or other frequencies → save numeric payDay provided by user
        resolvedPayDay = payDay;
      }
    }

    // Fast-fail if DB is not connected to avoid long timeouts
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: 'Database unavailable. Please try again shortly.' });
    }

    // Load active Users and Learners
    const [activeUsers, activeLearners] = await Promise.all([
      User.find({ 
        _id: { $in: employeeIds }, 
        status: 'ACTIVE' 
      }),
      Learner.find({ 
        _id: { $in: employeeIds }, 
        status: 'ACTIVE' 
      })
    ]);

    const matchedEmployees = [];

    const userMap = new Map(activeUsers.map(user => [user._id.toString(), user]));
    const learnerMap = new Map(activeLearners.map(learner => [learner._id.toString(), learner]));

    for (const id of employeeIds) {
      const idStr = id.toString();
      if (userMap.has(idStr)) {
        matchedEmployees.push({
          role: 'User',
          employee: userMap.get(idStr)._id,
          earnings: [],
          deductions: [],
          totals: {
            gross: 0,
            deductions: 0,
            net: 0,
            employerContributions: 0,
            employerRelief: 0
          }
        });
      } else if (learnerMap.has(idStr)) {
        matchedEmployees.push({
          role: 'Learner',
          employee: learnerMap.get(idStr)._id,
          earnings: [],
          deductions: [],
          totals: {
            gross: 0,
            deductions: 0,
            net: 0,
            employerContributions: 0,
            employerRelief: 0
          }
        });
      }
    }

    if (matchedEmployees.length === 0) {
      return res.status(400).json({ message: 'No valid active employees found.' });
    }

    // Enforce: an employee can only belong to one overlapping payrun at a time
    const start = new Date(payPeriod?.startDate);
    const end = new Date(payPeriod?.endDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return res.status(400).json({ message: 'Invalid pay period dates' });
    }

    const conflicting = await Payrun.find({
      company: user.company,
      status: { $in: ['draft', 'pending_approval', 'approved', 'processed', 'paid'] },
      'employees.employee': { $in: employeeIds },
      'payPeriod.startDate': { $lte: end },
      'payPeriod.endDate': { $gte: start }
    })
      .select('name payPeriod employees')
      .populate('employees.employee', 'firstName lastName personalDetails employmentDetails')
      .lean();

    if (conflicting && conflicting.length > 0) {
      const conflictingEmployeeIds = new Set();
      conflicting.forEach(pr => {
        pr.employees.forEach(emp => {
          if (employeeIds.some(id => id.toString() === emp.employee?._id?.toString())) {
            conflictingEmployeeIds.add(emp.employee?._id?.toString());
          }
        });
      });

      // Build conflicting employees list from populated docs to avoid undefined references
      const seen = new Set();
      const conflictingEmployees = [];
      conflicting.forEach(pr => {
        (pr.employees || []).forEach(emp => {
          const e = emp.employee;
          const idStr = e?._id?.toString();
          if (idStr && conflictingEmployeeIds.has(idStr) && !seen.has(idStr)) {
            seen.add(idStr);
            conflictingEmployees.push({
              id: e._id,
              firstName: e.firstName || e.personalDetails?.firstName || e.learnerName || '',
              lastName: e.lastName || e.personalDetails?.lastName || e.surname || ''
            });
          }
        });
      });

      return res.status(409).json({
        message: 'Some employees are already assigned to another payrun in the selected period',
        conflictingEmployees,
      });
    }
    const payrun = new Payrun({
      company: user.company,
      name,
      frequency,
      payDay: resolvedPayDay, // Store the payDay configuration
      payPeriod: {
        ...payPeriod,
        payDate: calculatedPayDate
      },
      employees: matchedEmployees,
      createdBy: req.user._id
    });

    await payrun.save();

    // Populate using dynamic model via refPath
    const populatedPayrun = await Payrun.findById(payrun._id).populate({
      path: 'employees.employee',
      select: 'firstName lastName learnerName surname employeeNumber employmentDetails department',
      // model not required if refPath is set correctly
    });

    res.status(201).json({
      message: 'Payrun created successfully',
      payrun: populatedPayrun
    });

  } catch (error) {
    console.error("Payrun creation error:", error);
    const isDbSelectionError =
      error?.name === 'MongoServerSelectionError' ||
      /server selection/i.test(error?.message || '') ||
      /connection .* closed/i.test(error?.message || '');

    if (isDbSelectionError) {
      return res.status(503).json({ message: 'Database is currently unreachable. Please try again later.' });
    }

    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const deletePayrun = async (req, res) => {
  try {
    const payrun = await Payrun.findByIdAndDelete(req.params.id);
    if (payrun) {
      res.status(200).json(payrun);
    } else {
      res.status(404).send('Payrun not found');
    }
  } catch (err) {
    routeErrors(res, err, "Error deleting files"); 
  }
};

const calculatePayrun = async (req, res) => {
  try {
    let payrun = await Payrun.findById(req.params.id);

    if (!payrun) {
      return res.status(404).json({ message: 'Payrun not found' });
    }

    for (let i = 0; i < payrun.employees.length; i++) {
      const empData = payrun.employees[i];
      const employeeId = empData.employee;
      
      let employee = await mongoose.model('User').findById(employeeId)
        .select('firstName lastName email type employmentDetails personalDetails dateOfBirth taxDetails identityNumber idNumber');
      
      if (!employee) {
        employee = await mongoose.model('Learner').findById(employeeId)
          .select('learnerName surname email type employmentDetails dateOfBirth taxDetails tradeDescription idNumber identityNumber');
      }
      
      if (employee) {
        payrun.employees[i].employee = employee;
        
        const currentSalary = employee.employmentDetails?.salary || 0;
        const currentStipend = employee.employmentDetails?.stipendAmount || 0;
        const currentEarningsAmount = empData.earnings?.reduce((sum, earning) => sum + (earning.amount || 0), 0) || 0;
        
        let expectedAmount = 0;
        if (employee.type === 'LEARNER') {
          expectedAmount = currentStipend;
        } else {
          expectedAmount = currentSalary;
        }
        
        if (currentEarningsAmount !== expectedAmount && expectedAmount > 0) {
          payrun.employees[i].earnings = [];
          
          if (employee.type === 'LEARNER') {
            payrun.employees[i].earnings.push({
              type: 'stipend',
              amount: currentStipend,
              description: 'Monthly Stipend',
              currency: 'ZAR'
            });
          } else {
            payrun.employees[i].earnings.push({
              type: 'basic',
              amount: currentSalary,
              description: 'Basic Salary',
              currency: 'ZAR'
            });
          }
          
          payrun.employees[i].totals = {
            gross: 0,
            deductions: 0,
            net: 0,
            employerContributions: 0,
            employerRelief: 0
          };
          payrun.employees[i].deductions = payrun.employees[i].deductions.filter(d => 
            !['tax', 'uif', 'sdl', 'leave'].includes((d?.type || '').toLowerCase())
          );
        }
      } else {
        payrun.employees[i].employee = { _id: employeeId, notFound: true };
      }
    }

    payrun.totals = {
      totalGross: 0,
      totalDeductions: 0,
      totalNet: 0,
      totalEmployer: 0,
      totalEmployerRelief: 0,
      employeeCount: payrun.employees.length
    };

    await ensureEmployeesPopulated(payrun);
    await manualPopulateEmployees(payrun);

    const calculator = new PayrollCalculator();
    const calculatedPayrun = await calculator.calculatePayrun(payrun);

    await calculatedPayrun.save();
    
    // Ensure payrun status is correct
    if (payrun.totals?.totalNet === 0) {
      return res.status(400).json({
        message: `Payrun must be re-calculated again. Current status: ${payrun.status}`,
      });
    }

    const populatedPayrun = await Payrun.findById(calculatedPayrun._id)
      .populate({ path: 'employees.employee', select: EMP_POPULATE_SELECT });

    res.json({ 
      message: 'Payrun calculated successfully', 
      payrun: populatedPayrun 
    });
  } catch (error) {
    console.error('Payrun calculation error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const submitForApproval = async (req, res) => {
  try {
    let payrun = await Payrun.findById(req.params.id);

    if (!payrun) {
      return res.status(404).json({ message: 'Payrun not found' });
    }

    // Ensure payrun status is correct
    if (payrun.totals?.totalNet === 0) {
      return res.status(400).json({
        message: `Payrun must be calculated before submit. Current status: ${payrun.status}`,
      });
    }

    if (payrun.status !== 'draft') {
      return res.status(400).json({ message: 'Payrun can only be submitted from draft status' });
    }

    payrun.status = 'pending_approval';
    await payrun.save();

    await AuditLog.create({ action: 'payrun_submitted', user: req.user._id, details: { payrunId: payrun._id } });

    // Return fully populated payrun for UI convenience
    const populated = await Payrun.findById(payrun._id)
      .populate('processedBy', 'profile firstName lastName')
      .populate('approvedBy', 'profile firstName lastName')
      .populate({ path: 'employees.employee', select: EMP_POPULATE_SELECT });
    res.json({ message: 'Payrun submitted for approval successfully', payrun: populated });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const approvePayrun = async (req, res) => {
  try {
    let payrun = await Payrun.findById(req.params.id)
      .populate('company')
      .populate({ path: 'employees.employee', select: EMP_POPULATE_SELECT });

    if (!payrun) {
      return res.status(404).json({ message: 'Payrun not found' });
    }

    // Ensure payrun status is correct
    if (payrun.totals?.totalNet === 0) {
      return res.status(400).json({
        message: `Payrun must be re-calculated again. Current status: ${payrun.status}`,
      });
    }

    if (payrun.status !== 'pending_approval') {
      return res.status(400).json({ message: 'Payrun is not pending approval' });
    }

    // Ensure employees populated and run calculations before approval
    await ensureEmployeesPopulated(payrun);
    await manualPopulateEmployees(payrun);

    const calculator = new PayrollCalculator();
    const calculated = await calculator.calculatePayrun(payrun);

    calculated.status = 'approved';
    calculated.approvedBy = req.user._id;
    calculated.approvedAt = new Date();
    await calculated.save();

    await AuditLog.create({ action: 'payrun_approved', user: req.user._id, details: { payrunId: calculated._id } });

    // Return fully populated payrun for UI convenience
    const populated = await Payrun.findById(calculated._id)
      .populate('processedBy', 'profile firstName lastName')
      .populate('approvedBy', 'profile firstName lastName')
      .populate({ path: 'employees.employee', select: EMP_POPULATE_SELECT });
    res.json({ message: 'Payrun approved successfully', payrun: populated });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const processPayrun = async (req, res) => {
  try {
    let payrun = await Payrun.findById(req.params.id)
      .populate({ path: 'employees.employee', select: EMP_POPULATE_SELECT });

    await ensureEmployeesPopulated(payrun);
    await manualPopulateEmployees(payrun);

    if (!payrun) {
      return res.status(404).json({ message: 'Payrun not found' });
    }

    // Ensure payrun status is correct
    if (payrun.totals?.totalNet === 0) {
      return res.status(400).json({
        message: `Payrun must be re-calculated again. Current status: ${payrun.status}`,
      });
    }

    if (payrun.status !== 'approved') {
      return res.status(400).json({ message: 'Payrun must be approved before processing' });
    }

    // Generate payslips
    for (const empPayroll of payrun.employees) {
      const payslip = new Payslip({
        payrun: payrun._id,
        employee: empPayroll.employee._id,
        company: payrun.company,
        period: payrun.payPeriod,
        earnings: empPayroll.earnings,
        deductions: empPayroll.deductions,
        totals: empPayroll.totals,
        // Note: YTD calculations would be implemented here
        ytdTotals: {
          gross: empPayroll.totals.gross, // This would be cumulative
          deductions: empPayroll.totals.deductions,
          net: empPayroll.totals.net
        }
      });

      await payslip.save();
    }

    payrun.status = 'processed';
    payrun.processedBy = req.user._id;
    payrun.processedAt = new Date();
    await payrun.save();

    await AuditLog.create({ action: 'payrun_processed', user: req.user._id, details: { payrunId: payrun._id } });
    res.json({ message: 'Payrun processed successfully', payrun });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Helpers
function computeEarningAmount(earning) {
  const amount = Number(earning.amount || 0);
  const hours = Number(earning.hours || 0);
  const rate = Number(earning.rate || 0);
  return amount > 0 ? amount : (hours > 0 && rate > 0 ? hours * rate : 0);
}

function recalcEmployeeTotals(emp) {
  const gross = (emp.earnings || []).reduce((sum, e) => sum + computeEarningAmount(e), 0);
  const deductions = (emp.deductions || []).reduce((sum, d) => sum + Number(d.amount || 0), 0);
  emp.totals = emp.totals || { gross: 0, deductions: 0, net: 0, employerContributions: 0 };
  emp.totals.gross = Number(gross.toFixed(2));
  emp.totals.deductions = Number(deductions.toFixed(2));
  emp.totals.net = Number((emp.totals.gross - emp.totals.deductions).toFixed(2));
}

// Add earning to an employee in a payrun
const addEmployeeEarning = async (req, res) => {
  try {
    const { id, empId } = { id: req.params.id, empId: req.params.empId };
    const payrun = await Payrun.findById(id).populate('employees.employee', 'firstName lastName learnerName surname employmentDetails personalDetails');
    if (!payrun) return res.status(404).json({ message: 'Payrun not found' });
    if (!['draft', 'pending_approval'].includes(payrun.status)) {
      return res.status(400).json({ message: 'Can only modify earnings in draft or pending approval' });
    }

    const emp = payrun.employees.find(e => e.employee._id.toString() === empId);
    if (!emp) return res.status(404).json({ message: 'Employee not in payrun' });

    emp.earnings.push({
      type: req.body.type || 'other',
      amount: req.body.amount,
      description: req.body.description,
      rate: req.body.rate,
      hours: req.body.hours,
    });
    recalcEmployeeTotals(emp);
    await payrun.save();
    return res.json({ message: 'Earning added', employee: emp });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update earning
const updateEmployeeEarning = async (req, res) => {
  try {
    const { id, empId, earningId } = { id: req.params.id, empId: req.params.empId, earningId: req.params.earningId };
    const payrun = await Payrun.findById(id).populate('employees.employee', 'firstName lastName learnerName surname employmentDetails personalDetails');
    if (!payrun) return res.status(404).json({ message: 'Payrun not found' });
    if (!['draft', 'pending_approval'].includes(payrun.status)) {
      return res.status(400).json({ message: 'Can only modify earnings in draft or pending approval' });
    }
    const emp = payrun.employees.find(e => e.employee._id.toString() === empId);
    if (!emp) return res.status(404).json({ message: 'Employee not in payrun' });
    const earning = emp.earnings.id(earningId);
    if (!earning) return res.status(404).json({ message: 'Earning not found' });
    Object.assign(earning, {
      type: req.body.type ?? earning.type,
      amount: req.body.amount ?? earning.amount,
      description: req.body.description ?? earning.description,
      rate: req.body.rate ?? earning.rate,
      hours: req.body.hours ?? earning.hours,
    });
    recalcEmployeeTotals(emp);
    await payrun.save();
    return res.json({ message: 'Earning updated', employee: emp });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete earning
const deleteEmployeeEarning = async (req, res) => {
  try {
    const { id, empId, earningId } = { id: req.params.id, empId: req.params.empId, earningId: req.params.earningId };
    const payrun = await Payrun.findById(id).populate('employees.employee', 'firstName lastName learnerName surname employmentDetails personalDetails');
    if (!payrun) return res.status(404).json({ message: 'Payrun not found' });
    if (!['draft', 'pending_approval'].includes(payrun.status)) {
      return res.status(400).json({ message: 'Can only modify earnings in draft or pending approval' });
    }
    const emp = payrun.employees.find(e => e.employee._id.toString() === empId);
    if (!emp) return res.status(404).json({ message: 'Employee not in payrun' });
    const earning = emp.earnings.id(earningId);
    if (!earning) return res.status(404).json({ message: 'Earning not found' });
    earning.deleteOne();
    recalcEmployeeTotals(emp);
    await payrun.save();
    return res.json({ message: 'Earning deleted', employee: emp });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Add deduction
const addEmployeeDeduction = async (req, res) => {
  try {
    const { id, empId } = { id: req.params.id, empId: req.params.empId };
    const payrun = await Payrun.findById(id).populate('employees.employee', 'firstName lastName learnerName surname employmentDetails personalDetails');
    if (!payrun) return res.status(404).json({ message: 'Payrun not found' });
    if (!['draft', 'pending_approval'].includes(payrun.status)) {
      return res.status(400).json({ message: 'Can only modify deductions in draft or pending approval' });
    }
    const emp = payrun.employees.find(e => e.employee._id.toString() === empId);
    if (!emp) return res.status(404).json({ message: 'Employee not in payrun' });
    emp.deductions.push({
      type: req.body.type || 'other',
      amount: req.body.amount,
      description: req.body.description,
    });
    recalcEmployeeTotals(emp);
    await payrun.save();
    return res.json({ message: 'Deduction added', employee: emp });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update deduction
const updateEmployeeDeduction = async (req, res) => {
  try {
    const { id, empId, deductionId } = { id: req.params.id, empId: req.params.empId, deductionId: req.params.deductionId };
    const payrun = await Payrun.findById(id).populate('employees.employee', 'firstName lastName learnerName surname employmentDetails personalDetails');
    if (!payrun) return res.status(404).json({ message: 'Payrun not found' });
    if (!['draft', 'pending_approval'].includes(payrun.status)) {
      return res.status(400).json({ message: 'Can only modify deductions in draft or pending approval' });
    }
    const emp = payrun.employees.find(e => e.employee._id.toString() === empId);
    if (!emp) return res.status(404).json({ message: 'Employee not in payrun' });
    const deduction = emp.deductions.id(deductionId);
    if (!deduction) return res.status(404).json({ message: 'Deduction not found' });
    Object.assign(deduction, {
      type: req.body.type ?? deduction.type,
      amount: req.body.amount ?? deduction.amount,
      description: req.body.description ?? deduction.description,
    });
    recalcEmployeeTotals(emp);
    await payrun.save();
    return res.json({ message: 'Deduction updated', employee: emp });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete deduction
const deleteEmployeeDeduction = async (req, res) => {
  try {
    const { id, empId, deductionId } = { id: req.params.id, empId: req.params.empId, deductionId: req.params.deductionId };
    const payrun = await Payrun.findById(id).populate('employees.employee', 'firstName lastName learnerName surname employmentDetails personalDetails');
    if (!payrun) return res.status(404).json({ message: 'Payrun not found' });
    if (!['draft', 'pending_approval'].includes(payrun.status)) {
      return res.status(400).json({ message: 'Can only modify deductions in draft or pending approval' });
    }
    const emp = payrun.employees.find(e => e.employee._id.toString() === empId);
    if (!emp) return res.status(404).json({ message: 'Employee not in payrun' });
    const deduction = emp.deductions.id(deductionId);
    if (!deduction) return res.status(404).json({ message: 'Deduction not found' });
    deduction.deleteOne();
    recalcEmployeeTotals(emp);
    await payrun.save();
    return res.json({ message: 'Deduction deleted', employee: emp });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Generate Bank EFT file for bank payments
const exportEFT = async (req, res) => {
  try {
    let payrun = await Payrun.findById(req.params.id)
      .populate('company')
      .populate({ 
        path: 'employees.employee', 
        select: EMP_POPULATE_SELECT 
      });

    await ensureEmployeesPopulated(payrun);
    await manualPopulateEmployees(payrun);

    if (!payrun) return res.status(404).json({ message: 'Payrun not found' });
    if (!['processed', 'paid', 'approved'].includes(payrun.status)) {
      return res.status(400).json({ message: 'Payrun must be approved or processed' });
    }

    const svc = new PaymentService();
    const eft = await svc.generateBankEFT(payrun, 'standard');

    res.setHeader('Content-Disposition', `attachment; filename=${eft.filename}`);
    res.setHeader('Content-Type', 'text/plain');
    return res.json({
      filename: eft.filename,
      content: eft.content
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Generate batch CSV for bank uploads
const exportBatchCSV = async (req, res) => {
  try {
    let payrun = await Payrun.findById(req.params.id)
      .populate('company')
      .populate({ path: 'employees.employee', select: EMP_POPULATE_SELECT });

    await ensureEmployeesPopulated(payrun);
    await manualPopulateEmployees(payrun);

    if (!payrun) return res.status(404).json({ message: 'Payrun not found' });
    if (!['processed', 'paid', 'approved'].includes(payrun.status)) {
      return res.status(400).json({ message: 'Payrun must be approved or processed' });
    }

    const svc = new PaymentService();
    const csv = await svc.generateBatchPaymentCSV(payrun);

    res.setHeader('Content-Disposition', `attachment; filename=${csv.filename}`);
    res.setHeader('Content-Type', 'text/csv');
    return res.json({
      filename: csv.filename,
      content: csv.content
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const disburseWallets = async (req, res) => {
  try {
    // Validate payrun ID
    const payrunId = req.params.id;
    if (!payrunId) {
      return res.status(400).json({ message: 'Payrun ID is required' });
    }

    // Fetch company
    const company = await Company.findOne();
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    // Fetch payrun
    const payrun = await Payrun.findById(payrunId)
      .populate(
        'employees.employee',
        'firstName lastName learnerName surname employmentDetails personalDetails'
      );

    if (!payrun) {
      return res.status(404).json({ message: 'Payrun not found' });
    }

    // Ensure payrun status is correct
    if (payrun.status !== 'processed') {
      return res.status(400).json({
        message: `Payrun must be processed. Current status: ${payrun.status}`,
      });
    }

    // Ensure user is authenticated
    if (!req.user?._id) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    // Correct IP extraction logic
    const ipAddress =
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.ip ||
      '0.0.0.0';

    const svc = new PaymentService();

    // Pass user ID + real IP
    const result = await svc.processDisbursement(
      payrun,
      req.user._id,
      ipAddress
    );

    // Update company last payrun reference
    company.recentPayrun = payrun.name;
    await company.save();

    return res.json({
      message: 'Disbursement processed successfully',
      ...result,
    });
  } catch (error) {
    console.error(`Error in disburseWallets controller: ${error.stack}`);
    res.status(500).json({
      message: 'A server error occurred while processing the disbursement.',
    });
  }
};

// Mark payrun as paid (after bank confirmation)
const markPaid = async (req, res) => {
  try {
    let payrun = await Payrun.findById(req.params.id);
    if (!payrun) return res.status(404).json({ message: 'Payrun not found' });
    if (payrun.status !== 'processed') return res.status(400).json({ message: 'Payrun must be processed' });

    payrun.status = 'paid';
    await payrun.save();
    await AuditLog.create({ action: 'payrun_paid', user: req.user._id, details: { payrunId: payrun._id } });

    // Return fully populated payrun for UI convenience
    const populated = await Payrun.findById(payrun._id)
      .populate('processedBy', 'profile firstName lastName')
      .populate('approvedBy', 'profile firstName lastName')
      .populate({ path: 'employees.employee', select: EMP_POPULATE_SELECT });
    return res.json({ message: 'Payrun marked as paid', payrun: populated });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Check availability of employees for a proposed pay period
const checkAvailability = async (req, res) => {
  try {
    const { startDate, endDate, employeeIds } = req.query;
    if (!startDate || !endDate || !employeeIds) {
      return res.status(400).json({ message: 'startDate, endDate and employeeIds are required' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return res.status(400).json({ message: 'Invalid dates' });
    }

    const ids = employeeIds.split(',').map(s => s.trim()).filter(Boolean);
    if (ids.length === 0) {
      return res.json({ unavailable: [] });
    }

    const conflicting = await Payrun.find({
      company: req.user.company,
      status: { $in: ['draft', 'pending_approval', 'approved', 'processed', 'paid'] },
      'employees.employee': { $in: ids },
      'payPeriod.startDate': { $lte: end },
      'payPeriod.endDate': { $gte: start },
    })
      .select('employees')
      .lean();

    const unavailableSet = new Set();
    conflicting.forEach(pr => {
      pr.employees.forEach(emp => {
        if (ids.includes(emp.employee?.toString())) {
          unavailableSet.add(emp.employee?.toString());
        }
      });
    });

    return res.json({ unavailable: Array.from(unavailableSet) });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getPayruns,
  getPayrun,
  deletePayrun,
  createPayrun,
  calculatePayrun,
  submitForApproval,
  approvePayrun,
  processPayrun,
  exportEFT,
  exportBatchCSV,
  disburseWallets,
  markPaid,
  addEmployeeEarning,
  updateEmployeeEarning,
  deleteEmployeeEarning,
  addEmployeeDeduction,
  updateEmployeeDeduction,
  deleteEmployeeDeduction,
  checkAvailability,
};

