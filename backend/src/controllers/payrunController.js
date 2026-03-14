const mongoose = require('mongoose');
const Payrun = require("../models/Payrun");
const Company = require("../models/Company");
const User = require("../models/user");
const Learner = require("../models/learner");
const Payslip = require("../models/Payslip");
const Timesheet = require("../models/Timesheet");
const Leave = require("../models/leave");
const LeaveBalance = require("../models/LeaveBalance")
const Overtime = require("../models/Overtime");
const EnterprisePayrollCalculator = require("../services/payrollCalculator");
const PaymentService = require("../services/PaymentService");
const AuditLog = require("../models/AuditLog");
const sarsTaxService = require("../services/SARSTaxService");
const { routeErrors } = require("../helpers/helper")

const EMP_POPULATE_SELECT = 'firstName lastName learnerName surname employeeNumber type employmentDetails personalDetails department dateOfBirth identityNumber idNumber';

// Initialize calculator
const calculator = new EnterprisePayrollCalculator();

// Helper: Ensure employees populated (from your original code)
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
    if (!emp?.employee) continue;
    
    // Check if already populated
    if (typeof emp.employee === 'object' && emp.employee._id) {
      continue;
    }
    
    const idStr = emp.employee.toString();
    if (emp.role === 'User') {
      userIds.push(idStr);
    } else if (emp.role === 'Learner') {
      learnerIds.push(idStr);
    } else {
      // Try both if role not specified
      userIds.push(idStr);
      learnerIds.push(idStr);
    }
  }

  if (userIds.length === 0 && learnerIds.length === 0) return payrun;

  const [users, learners] = await Promise.all([
    User.find({ _id: { $in: userIds } }).select(EMP_POPULATE_SELECT).lean(),
    Learner.find({ _id: { $in: learnerIds } }).select(EMP_POPULATE_SELECT).lean(),
  ]);

  const userMap = new Map(users.map(u => [u._id.toString(), u]));
  const learnerMap = new Map(learners.map(l => [l._id.toString(), l]));

  for (const emp of payrun.employees) {
    if (!emp?.employee) continue;
    
    // Skip if already populated
    if (typeof emp.employee === 'object' && emp.employee._id) {
      continue;
    }
    
    const idStr = emp.employee.toString();
    
    if (emp.role === 'User' && userMap.has(idStr)) {
      emp.employee = userMap.get(idStr);
    } else if (emp.role === 'Learner' && learnerMap.has(idStr)) {
      emp.employee = learnerMap.get(idStr);
    } else {
      // Try both if role ambiguous
      emp.employee = userMap.get(idStr) || learnerMap.get(idStr) || emp.employee;
    }
  }
  
  return payrun;
}

/**
 * Collect timesheet data for current month
 */
const collectTimesheetData = async (employeeIds, companyId, options = {}) => {
  // Get current month date range
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  
  const startDate = options.startDate || new Date(year, month, 1); // First day of current month
  const endDate = options.endDate || new Date(year, month + 1, 0); // Last day of current month
  
  // Format dates for query (YYYY-MM-DD)
  const formatDate = (date) => date.toISOString().split('T')[0];
  const queryStartDate = formatDate(startDate);
  const queryEndDate = formatDate(endDate);
  
  console.log('Collecting timesheets for current month:', { 
    startDate: queryStartDate, 
    endDate: queryEndDate,
    employeeIds: employeeIds.map(id => id) 
  });
  
  // Find timesheets that have days in the current month
  const timesheets = await Timesheet.find({
    employee: { $in: employeeIds },
    // company: companyId,
    // Check if any day in the timesheet falls within current month
    $or: [
      { weekStartDate: { $lte: queryEndDate } },
      { weekEndDate: { $gte: queryStartDate } }
    ]
  }).lean();

  console.log(`Found ${timesheets.length} timesheets for current month`);

  // Process timesheets
  const processedTimesheets = timesheets.map(ts => {
    // Filter days that fall within current month
    const relevantDays = ts.days.filter(day => 
      day.workDate >= queryStartDate && day.workDate <= queryEndDate
    );

    // Calculate totals for current month only
    const totalRegular = relevantDays.reduce((sum, day) => sum + (day.regularMinutes || 0), 0);
    const totalOvertime = relevantDays.reduce((sum, day) => sum + (day.overtimeMinutes || 0), 0);
    const absentDays = relevantDays.filter(day => day.status === 'absent').length;
    const presentDays = relevantDays.filter(day => 
      day.status === 'present' || day.status === 'open'
    ).length;

    // Calculate attendance percentage
    const totalWorkingDays = relevantDays.filter(day => !day.isWeekend && !day.isHoliday).length;
    const attendanceRate = totalWorkingDays > 0 ? (presentDays / totalWorkingDays) * 100 : 0;

    return {
      employee: ts.employee,
      employeeId: ts.employee?.toString(),
      timesheetId: ts._id,
      weekStart: ts.weekStartDate,
      weekEnd: ts.weekEndDate,
      month: `${year}-${String(month + 1).padStart(2, '0')}`,
      regularHours: totalRegular / 60,
      overtimeHours: totalOvertime / 60,
      overtimeDetails: relevantDays
        .filter(d => d.overtimeMinutes > 0)
        .map(d => ({
          date: d.workDate,
          hours: d.overtimeMinutes / 60,
          type: d.isHoliday ? 'holiday' : d.isWeekend ? 'weekend' : 'weekday',
          rate: d.isHoliday ? 2 : d.isWeekend ? 1.5 : 1.5,
          isApproved: ts.status === 'approved'
        })),
      absentDays,
      presentDays,
      lateDays: relevantDays.filter(d => d.status === 'late').length,
      earlyDepartureDays: relevantDays.filter(d => d.status === 'early').length,
      attendanceRate: Math.round(attendanceRate * 100) / 100,
      isApproved: ts.status === 'approved',
      status: ts.status
    };
  });

  return processedTimesheets;
};

/**
 * Collect leave data for current month
 */
const collectLeaveData = async (employeeIds, companyId, options = {}) => {
  // Get current month date range
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  
  const startDate = options.startDate || new Date(year, month, 1);
  const endDate = options.endDate || new Date(year, month + 1, 0);
  
  console.log('Collecting leave for current month:', { 
    startDate: startDate.toISOString().split('T')[0], 
    endDate: endDate.toISOString().split('T')[0] 
  });
  
  const leaves = await Leave.find({
    employee: { $in: employeeIds },
    // company: companyId,
    status: 'approved',
    $or: [
      { startDate: { $lte: endDate }, endDate: { $gte: startDate } }
    ]
  }).lean();

  console.log(`Found ${leaves.length} leave records for current month`);

  // Get leave balances for all employees
  const leaveBalances = await LeaveBalance.find({
    employee: { $in: employeeIds },
    year: year
  }).lean();
  
  const balanceMap = {};
  leaveBalances.forEach(b => {
    balanceMap[b.employee.toString()] = b;
  });

  return leaves.map(leave => {
    const leaveStart = new Date(leave.startDate);
    const leaveEnd = new Date(leave.endDate);
    
    // Calculate overlap with current month
    const actualStart = leaveStart > startDate ? leaveStart : startDate;
    const actualEnd = leaveEnd < endDate ? leaveEnd : endDate;
    
    // Calculate days in current month
    const daysInMonth = Math.ceil((actualEnd - actualStart) / (1000 * 60 * 60 * 24)) + 1;
    
    // Determine if leave is paid
    const paidLeaveTypes = ['annual', 'sick', 'family', 'maternity', 'paternity'];
    const isPaidLeave = paidLeaveTypes.includes(leave.leaveType);
    
    // Get balance info
    const balance = balanceMap[leave.employee.toString()];
    const leaveTypeBalance = balance ? balance[leave.leaveType] : null;

    return {
      employee: leave.employee,
      employeeId: leave.employee?.toString(),
      leaveId: leave._id,
      leaveType: leave.leaveType,
      daysTaken: daysInMonth,
      unpaidDays: !isPaidLeave ? daysInMonth : 0,
      paidDays: isPaidLeave ? daysInMonth : 0,
      startDate: leave.startDate,
      endDate: leave.endDate,
      month: `${year}-${String(month + 1).padStart(2, '0')}`,
      status: leave.status,
      isApproved: leave.status === 'approved',
      balance: leaveTypeBalance ? {
        entitlement: leaveTypeBalance.entitlement,
        taken: leaveTypeBalance.taken,
        remaining: leaveTypeBalance.balance
      } : null,
      wouldExceedBalance: leaveTypeBalance ? 
        (leaveTypeBalance.balance < daysInMonth) : false
    };
  });
};

/**
 * Collect overtime data for current month
 */
const collectOvertimeData = async (employeeIds, companyId, options = {}) => {
  // Get current month date range
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  
  const startDate = options.startDate || new Date(year, month, 1);
  const endDate = options.endDate || new Date(year, month + 1, 0);
  
  // Format dates for query (YYYY-MM-DD)
  const formatDate = (date) => date.toISOString().split('T')[0];
  const queryStartDate = formatDate(startDate);
  const queryEndDate = formatDate(endDate);
  
  console.log('Collecting overtime for current month:', { 
    startDate: queryStartDate, 
    endDate: queryEndDate 
  });
  
  const overtime = await Overtime.find({
    employee: { $in: employeeIds },
    // company: companyId,
    workDate: { $gte: queryStartDate, $lte: queryEndDate },
    status: { $in: ['approved', 'auto_calculated'] }
  }).lean();

  console.log(`Found ${overtime.length} overtime records for current month`);

  // Get employee hourly rates
  const employees = await User.find({ _id: { $in: employeeIds } })
    .select('employmentDetails.salary employmentDetails.hourlyRate')
    .lean();
  
  const employeeMap = {};
  employees.forEach(emp => {
    employeeMap[emp._id.toString()] = emp;
  });

  // Group overtime by employee and calculate totals
  const overtimeByEmployee = {};
  
  const processedOvertime = overtime.map(ot => {
    const employee = employeeMap[ot.employee.toString()];
    const monthlySalary = employee?.employmentDetails?.salary || 0;
    const hourlyRate = employee?.employmentDetails?.hourlyRate || (monthlySalary / 173.33);
    
    const hours = ot.minutes / 60;
    const amount = hours * hourlyRate * ot.rate;
    
    // Group by employee
    const empId = ot.employee.toString();
    if (!overtimeByEmployee[empId]) {
      overtimeByEmployee[empId] = {
        totalMinutes: 0,
        totalAmount: 0,
        records: []
      };
    }
    
    overtimeByEmployee[empId].totalMinutes += ot.minutes;
    overtimeByEmployee[empId].totalAmount += amount;
    overtimeByEmployee[empId].records.push(ot._id);
    
    return {
      employee: ot.employee,
      employeeId: ot.employee?.toString(),
      overtimeId: ot._id,
      employeeId: ot.employee,
      date: ot.workDate,
      minutes: ot.minutes,
      hours: hours,
      type: ot.type,
      rate: ot.rate,
      amount: Math.round(amount * 100) / 100,
      status: ot.status,
      isApproved: ['approved', 'auto_calculated'].includes(ot.status),
      month: `${year}-${String(month + 1).padStart(2, '0')}`
    };
  });

  // Add summary info to each employee's overtime records
  const result = processedOvertime.map(ot => {
    const empId = ot.employeeId.toString();
    const summary = overtimeByEmployee[empId];
    return {
      ...ot,
      monthlyTotal: {
        minutes: summary.totalMinutes,
        hours: summary.totalMinutes / 60,
        amount: Math.round(summary.totalAmount * 100) / 100
      }
    };
  });

  return result;
};

/**
 * Get current month summary for all employees
 */
const getCurrentMonthSummary = async (employeeIds, companyId) => {
  const [timesheets, leave, overtime] = await Promise.all([
    collectTimesheetData(employeeIds, companyId),
    collectLeaveData(employeeIds, companyId),
    collectOvertimeData(employeeIds, companyId)
  ]);

  // Calculate totals
  const summary = {
    month: new Date().toLocaleString('default', { month: 'long', year: 'numeric' }),
    totalEmployees: employeeIds.length,
    timesheets: {
      count: timesheets.length,
      totalRegularHours: timesheets.reduce((sum, t) => sum + t.regularHours, 0),
      totalOvertimeHours: timesheets.reduce((sum, t) => sum + t.overtimeHours, 0),
      totalAbsentDays: timesheets.reduce((sum, t) => sum + t.absentDays, 0),
      averageAttendance: timesheets.reduce((sum, t) => sum + (t.attendanceRate || 0), 0) / timesheets.length
    },
    leave: {
      count: leave.length,
      totalDays: leave.reduce((sum, l) => sum + l.daysTaken, 0),
      paidDays: leave.reduce((sum, l) => sum + l.paidDays, 0),
      unpaidDays: leave.reduce((sum, l) => sum + l.unpaidDays, 0),
      byType: leave.reduce((acc, l) => {
        acc[l.leaveType] = (acc[l.leaveType] || 0) + l.daysTaken;
        return acc;
      }, {})
    },
    overtime: {
      count: overtime.length,
      totalHours: overtime.reduce((sum, o) => sum + o.hours, 0),
      totalAmount: overtime.reduce((sum, o) => sum + (o.amount || 0), 0),
      byType: overtime.reduce((acc, o) => {
        acc[o.type] = (acc[o.type] || 0) + o.hours;
        return acc;
      }, {})
    }
  };

  console.log('Current Month Summary:', summary);
  return summary;
};

/*
 * ENHANCED: Create payrun with data collection
 */
const createPayrun = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { name, payPeriod, employeeIds, frequency = 'monthly', payDay, autoCollect = true } = req.body;
    
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Validate input
    if (!Array.isArray(employeeIds) || employeeIds.length === 0) {
      return res.status(400).json({ message: 'employeeIds must be a non-empty array' });
    }

    if (!name || !payPeriod?.startDate || !payPeriod?.endDate) {
      return res.status(400).json({ message: 'name and payPeriod are required' });
    }

    // Calculate payday
    let calculatedPayDate = payPeriod?.payDate || Payrun.calculatePayday(payPeriod.startDate, frequency, payDay);
    if (!calculatedPayDate) {
      return res.status(400).json({ message: 'Invalid frequency or start date' });
    }

    // Check conflicts
    // Enforce: an employee can only belong to one overlapping payrun at a time
    const start = new Date(payPeriod?.startDate);
    const end = new Date(payPeriod?.endDate);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return res.status(400).json({ message: 'Invalid pay period dates' });
    }

    const conflicting = await Payrun.find({
      company: user.company,
      status: { $in: ['draft', 'pending_approval', 'approved', 'processed'] },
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

    // Load employees
    const [activeUsers, activeLearners] = await Promise.all([
      User.find({ _id: { $in: employeeIds }, status: 'ACTIVE' }).session(session),
      Learner.find({ _id: { $in: employeeIds }, status: 'ACTIVE' }).session(session)
    ]);

    // Collect integration data if requested
    let timesheetData = [], leaveData = [], overtimeData = [];
    if (autoCollect) {
      const allEmployeeIds = [...activeUsers.map(u => u._id), ...activeLearners.map(l => l._id)];
      
      [timesheetData, leaveData, overtimeData] = await Promise.all([
        collectTimesheetData(allEmployeeIds, user.company),
        collectLeaveData(allEmployeeIds, user.company),
        collectOvertimeData(allEmployeeIds, user.company)
      ]);

      // Get monthly summary
      const monthlySummary = await getCurrentMonthSummary(allEmployeeIds, user.company);
      
      console.log('CURRENT MONTH DATA COLLECTION SUMMARY:', {
        timesheetsFound: timesheetData.length,
        leaveFound: leaveData.length,
        overtimeFound: overtimeData.length,
        totalOvertimeHours: monthlySummary.overtime.totalHours,
        totalOvertimeAmount: monthlySummary.overtime.totalAmount,
        totalLeaveDays: monthlySummary.leave.totalDays,
        monthlySummary
      });
    }

    // Build employee payroll entries with integration data
    const matchedEmployees = [];
    const addEmployee = (emp, role) => {
      const empId = emp._id.toString();
      
      matchedEmployees.push({
        role,
        employee: emp._id,
        timesheets: timesheetData.filter(t => t.employeeId?.toString() === empId || t.employee?.toString() === empId),
        leaveImpacts: leaveData.filter(l => l.employeeId?.toString() === empId || l.employee?.toString() === empId),
        overtimeDetails: overtimeData.filter(o => o.employeeId?.toString() === empId || o.employee?.toString() === empId),
        earnings: [],
        deductions: [],
        totals: {
          gross: 0, deductions: 0, net: 0,
          employerContributions: 0, employerRelief: 0
        }
      });
    };

    activeUsers.forEach(u => addEmployee(u, 'User'));
    activeLearners.forEach(l => addEmployee(l, 'Learner'));

    if (matchedEmployees.length === 0) {
      return res.status(400).json({ message: 'No valid active employees found.' });
    }

    session.startTransaction();

    // Create payrun
    const payrun = new Payrun({
      company: user.company,
      name,
      frequency,
      payDay: typeof payDay === 'string' ? payDay : calculatedPayDate.getDate().toString(),
      payPeriod: {
        ...payPeriod,
        payDate: calculatedPayDate,
        actualWorkingDays: 21.67 // Would calculate actual working days
      },
      employees: matchedEmployees,
      createdBy: req.user._id,
      status: autoCollect ? 'pending_approval' : 'draft',
      stages: {
        dataCollection: { completed: autoCollect, at: autoCollect ? new Date() : null }
      }
    });

    await payrun.save({ session });
    await session.commitTransaction();

    // Populate and return
    const populatedPayrun = await Payrun.findById(payrun._id)
      .populate({ path: 'employees.employee', select: EMP_POPULATE_SELECT });

    res.status(201).json({
      message: 'Payrun created successfully',
      payrun: populatedPayrun,
      collectedData: {
        timesheets: timesheetData.length,
        leaveRecords: leaveData.length,
        overtimeRecords: overtimeData.length
      }
    });

  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    console.error("Payrun creation error:", error);
    res.status(500).json({ message: 'Server error', error: error.message });
  } finally {
    session.endSession();
  }
};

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

/**
 * ENHANCED: delete payrun with data collection
 */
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
      status: { $in: ['draft', 'pending_approval', 'approved', 'processed', 'on_going'] },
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

// calculates the payrun  
const calculatePayrun = async (req, res) => {
  try {
    let payrun = await Payrun.findById(req.params.id);

    if (!payrun) {
      return res.status(404).json({ message: 'Payrun not found' });
    }

    // Get all employee IDs from the payrun
    const employeeIds = payrun.employees.map(emp => emp.employee);
    
    // Format dates for queries
    const formatDateForQuery = (date) => {
      const d = new Date(date);
      return d.toISOString().split('T')[0];
    };

    const startDate = formatDateForQuery(payrun.payPeriod.startDate);
    const endDate = formatDateForQuery(payrun.payPeriod.endDate);
    const companyId = payrun.company;

    // ✅ FETCH FRESH DATA DIRECTLY FROM DATABASE
    const [timesheetData, leaveData, overtimeData] = await Promise.all([
      collectTimesheetData(employeeIds, companyId),
      collectLeaveData(employeeIds, companyId),
      collectOvertimeData(employeeIds, companyId)
    ]);

    // Map data by employee for easy access
    const timesheetsByEmployee = {};
    const leaveByEmployee = {};
    const overtimeByEmployee = {};

    timesheetData.forEach(t => {
      const empId = t.employee?.toString() || t.employeeId?.toString();
      if (!timesheetsByEmployee[empId]) timesheetsByEmployee[empId] = [];
      timesheetsByEmployee[empId].push(t);
    });

    leaveData.forEach(l => {
      const empId = l.employee?.toString() || l.employeeId?.toString();
      if (!leaveByEmployee[empId]) leaveByEmployee[empId] = [];
      leaveByEmployee[empId].push(l);
    });

    overtimeData.forEach(o => {
      const empId = o.employee?.toString() || o.employeeId?.toString();
      if (!overtimeByEmployee[empId]) overtimeByEmployee[empId] = [];
      overtimeByEmployee[empId].push(o);
    });

    // Process each employee
    for (let i = 0; i < payrun.employees.length; i++) {
      const empData = payrun.employees[i];
      const employeeId = empData.employee;
      const empIdStr = employeeId.toString();
      
      // ✅ ATTACH FRESH DATA TO EMPLOYEE
      payrun.employees[i].timesheets = timesheetsByEmployee[empIdStr] || [];
      payrun.employees[i].leaveImpacts = leaveByEmployee[empIdStr] || [];
      payrun.employees[i].overtimeDetails = overtimeByEmployee[empIdStr] || [];
      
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

    const calculatedPayrun = await calculator.calculatePayrun(payrun, {
      includeTimesheets: true,
      includeLeave: true,
      includeOvertime: true,
      calculatedBy: req.user._id
    });

    await calculatedPayrun.save();

    // Ensure payrun status is correct
    if (payrun.totals?.totalNet === 0) {
      return res.status(400).json({
        message: `Payrun must be re-calculated again. Current status: ${payrun.status}`,
      });
    }

    const populatedPayrun = await Payrun.findById(calculatedPayrun._id)
      .populate({ path: 'employees.employee', select: EMP_POPULATE_SELECT })
      .lean();

    res.json({ 
      message: 'Payrun calculated successfully', 
      payrun: populatedPayrun 
    });
  } catch (error) {
    console.error('Payrun calculation error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/**
 * NEW: Recalculate single employee
 */
const recalculateEmployee = async (req, res) => {
  try {
    const { id, empId } = req.params;
    const payrun = await Payrun.findById(id);
    
    if (!payrun) return res.status(404).json({ message: 'Payrun not found' });
    if (!['draft', 'calculated', 'pending_review'].includes(payrun.status)) {
      return res.status(400).json({ message: 'Cannot modify employee in current payrun status' });
    }

    const empIndex = payrun.employees.findIndex(e => e.employee.toString() === empId);
    if (empIndex === -1) return res.status(404).json({ message: 'Employee not found in payrun' });

    await calculator.initialize();
    await ensureEmployeesPopulated(payrun);
    await manualPopulateEmployees(payrun);

    // Recalculate specific employee
    await calculator.calculateEmployeePayroll(payrun.employees[empIndex], payrun, {
      includeTimesheets: true,
      includeLeave: true,
      includeOvertime: true
    });

    payrun.recalculateTotals();
    await payrun.save();

    res.json({
      message: 'Employee recalculated successfully',
      employee: payrun.employees[empIndex],
      payrunTotals: payrun.totals
    });

  } catch (error) {
    console.error('Recalculation error:', error);
    res.status(500).json({ message: 'Recalculation failed', error: error.message });
  }
};
    
/**
 * NEW: Refresh integration data (timesheets, leave, overtime)
 */
const refreshIntegrationData = async (req, res) => {
  try {
    const payrun = await Payrun.findById(req.params.id);
    if (!payrun) return res.status(404).json({ message: 'Payrun not found' });

    const employeeIds = payrun.employees.map(e => e.employee);
    const { startDate, endDate } = payrun.payPeriod;
    const companyId = payrun.company;

    // Collect fresh data
    const [timesheetData, leaveData, overtimeData] = await Promise.all([
      collectTimesheetData(employeeIds, startDate, endDate, companyId),
      collectLeaveData(employeeIds, startDate, endDate, companyId),
      collectOvertimeData(employeeIds, startDate, endDate, companyId)
    ]);

    // Update each employee's integration data
    for (const emp of payrun.employees) {
      const empId = emp.employee.toString();
      emp.timesheets = timesheetData.filter(t => t.employee?.toString() === empId);
      emp.leaveImpacts = leaveData.filter(l => l.employee?.toString() === empId);
      emp.overtimeDetails = overtimeData.filter(o => o.employee?.toString() === empId);
    }

    payrun.stages.dataCollection = {
      completed: true,
      at: new Date(),
      by: req.user._id
    };

    await payrun.save();

    res.json({
      message: 'Integration data refreshed',
      collected: {
        timesheets: timesheetData.length,
        leaveRecords: leaveData.length,
        overtimeRecords: overtimeData.length
      }
    });

  } catch (error) {
    console.error('Refresh error:', error);
    res.status(500).json({ message: 'Failed to refresh data', error: error.message });
  }
};
    
/**
 * ENHANCED: Submit for approval with validation
 */
const submitForApproval = async (req, res) => {
  try {
    let payrun = await Payrun.findById(req.params.id);
    if (!payrun) return res.status(404).json({ message: 'Payrun not found' });

    // Validation checks
    if (payrun.status !== 'draft') {
      return res.status(400).json({ 
        message: 'Payrun must be calculated before submission',
        currentStatus: payrun.status 
      });
    }

    if (payrun.totals.totalNet === 0) {
      return res.status(400).json({ message: 'Cannot submit payrun with zero net pay' });
    }

    // Check for held employees
    const heldEmployees = payrun.employees.filter(e => e.status === 'held');
    if (heldEmployees.length > 0) {
      return res.status(400).json({
        message: 'Cannot submit with held employees',
        heldEmployees: heldEmployees.map(e => ({
          id: e.employee,
          reason: e.holdReason
        }))
      });
    }

    // Update status
    payrun.status = 'pending_approval';
    payrun.stages.review = {
      completed: true,
      at: new Date(),
      by: req.user._id
    };

    await payrun.save();

    await AuditLog.create({
      action: 'payrun_submitted',
      user: req.user._id,
      details: { payrunId: payrun._id, gross: payrun.totals.totalGross, net: payrun.totals.totalNet }
    });

    const populated = await Payrun.findById(payrun._id)
      .populate('processedBy approvedBy', 'firstName lastName')
      .populate({ path: 'employees.employee', select: EMP_POPULATE_SELECT });

    res.json({ message: 'Payrun submitted for approval', payrun: populated });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
    
/**
 * ENHANCED: Approve payrun with final calculation
 */
const approvePayrun = async (req, res) => {
  try {
    let payrun = await Payrun.findById(req.params.id)
      .populate('company')
      .populate({ path: 'employees.employee', select: EMP_POPULATE_SELECT });

    if (!payrun) return res.status(404).json({ message: 'Payrun not found' });
    if (payrun.status !== 'pending_approval') {
      return res.status(400).json({ message: 'Payrun is not pending approval' });
    }

    // Final recalculation to ensure accuracy
    await ensureEmployeesPopulated(payrun);
    await manualPopulateEmployees(payrun);
    await calculator.initialize();
    
    const finalPayrun = await calculator.calculatePayrun(payrun, {
      includeTimesheets: true,
      includeLeave: true,
      includeOvertime: true
    });

    finalPayrun.status = 'approved';
    finalPayrun.approvedBy = req.user._id;
    finalPayrun.approvedAt = new Date();
    finalPayrun.stages.approval = {
      completed: true,
      at: new Date(),
      by: req.user._id
    };

    await finalPayrun.save();

    await AuditLog.create({
      action: 'payrun_approved',
      user: req.user._id,
      details: { 
        payrunId: finalPayrun._id, 
        totalNet: finalPayrun.totals.totalNet,
        totalCost: finalPayrun.totals.totalCostToCompany
      }
    });

    const populated = await Payrun.findById(finalPayrun._id)
      .populate('processedBy approvedBy', 'firstName lastName')
      .populate({ path: 'employees.employee', select: EMP_POPULATE_SELECT });

    res.json({ message: 'Payrun approved successfully', payrun: populated });

  } catch (error) {
    console.error('Approval error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/**
 * ENHANCED: Process payrun with payslip generation using detailed schema
 */
const processPayrun = async (req, res) => {
  try {
    let payrun = await Payrun.findById(req.params.id)
      .populate({ path: 'employees.employee', select: EMP_POPULATE_SELECT });

    await ensureEmployeesPopulated(payrun);
    await manualPopulateEmployees(payrun);

    if (!payrun) return res.status(404).json({ message: 'Payrun not found' });
    if (payrun.status !== 'approved') {
      return res.status(400).json({ message: 'Payrun must be approved before processing' });
    }

    // Generate payslips
    const payslips = [];
    const processingSummary = {
      totalEmployees: payrun.employees.length,
      withTimesheets: 0,
      withLeave: 0,
      withOvertime: 0
    };

    for (const empPayroll of payrun.employees) {
      const employee = empPayroll.employee;
      
      // Calculate integration stats
      if (empPayroll.timesheets?.length > 0) processingSummary.withTimesheets++;
      if (empPayroll.leaveImpacts?.length > 0) processingSummary.withLeave++;
      if (empPayroll.overtimeDetails?.length > 0) processingSummary.withOvertime++;

      // Get leave balances
      let leaveBalances = null;
      try {
        const LeaveBalance = require('../models/LeaveBalance');
        leaveBalances = await LeaveBalance.findOne({
          employee: employee._id,
          year: new Date().getFullYear()
        }).lean();
      } catch (error) {
        console.log('Leave balances not found for employee:', employee._id);
      }

      // Build overtime details
      const overtimeDetails = empPayroll.overtimeDetails?.map(ot => ({
        date: ot.date,
        hours: ot.hours,
        rate: ot.rate,
        amount: ot.amount || (ot.hours * (employee.employmentDetails?.hourlyRate || 0) * ot.rate),
        type: ot.type
      })) || [];

      // Calculate overtime total
      const overtimeTotal = overtimeDetails.reduce((sum, ot) => sum + (ot.amount || 0), 0);

      // Build allowance details
      const allowanceDetails = empPayroll.earnings
        ?.filter(e => ['allowance', 'car_allowance', 'travel_allowance'].includes(e.type))
        .map(e => ({
          type: e.type,
          amount: e.amount,
          taxable: e.taxable !== false
        })) || [];

      const allowancesTotal = allowanceDetails.reduce((sum, a) => sum + a.amount, 0);

      // Get basic salary details
      const basicEarning = empPayroll.earnings?.find(e => e.type === 'basic' || e.type === 'stipend');
      const workingDays = payrun.payPeriod.actualWorkingDays || 21.67;
      const dailyRate = basicEarning?.amount ? basicEarning.amount / workingDays : 0;

      // Calculate tax month (1-12)
      const payDate = new Date(payrun.payPeriod.payDate);
      const taxMonth = payDate.getMonth() + 1; // 1-12

      const payslip = new Payslip({
        // References
        payrun: payrun._id,
        employee: employee._id,
        employeeModel: empPayroll.role,
        company: payrun.company,
        
        // Period
        period: {
          startDate: payrun.payPeriod.startDate,
          endDate: payrun.payPeriod.endDate,
          payDate: payrun.payPeriod.payDate,
          workingDays: workingDays,
          taxYear: payrun.taxYear?.assessmentYear,
          taxMonth: taxMonth
        },
        
        // Detailed earnings
        earnings: {
          basic: basicEarning?.amount || 0,
          basicDetails: {
            annualSalary: (basicEarning?.amount || 0) * 12,
            daysWorked: workingDays - (empPayroll.leaveImpacts?.reduce((sum, l) => sum + (l.unpaidDays || 0), 0) || 0),
            dailyRate: dailyRate
          },
          overtime: overtimeTotal,
          overtimeDetails: overtimeDetails,
          allowances: allowancesTotal,
          allowanceDetails: allowanceDetails,
          bonus: empPayroll.earnings?.find(e => e.type === 'bonus')?.amount || 0,
          leavePayout: empPayroll.earnings?.find(e => e.type === 'leave_payout')?.amount || 0,
          other: empPayroll.earnings
            ?.filter(e => !['basic', 'stipend', 'overtime', 'allowance', 'car_allowance', 'travel_allowance', 'bonus', 'leave_payout'].includes(e.type))
            .reduce((sum, e) => sum + e.amount, 0) || 0,
          total: empPayroll.totals.gross
        },
        
        // Detailed deductions
        deductions: {
          paye: empPayroll.deductions?.find(d => d.type === 'paye')?.amount || 0,
          payeDetails: {
            annualEquivalent: empPayroll.taxCalculation?.annualEquivalent,
            grossTax: empPayroll.taxCalculation?.grossTax,
            rebates: empPayroll.taxCalculation?.rebates,
            netTax: empPayroll.taxCalculation?.netTax,
            taxBracket: empPayroll.taxCalculation?.taxBracket?.description || empPayroll.taxCalculation?.taxBracket
          },
          uif: empPayroll.deductions?.find(d => d.type === 'uif')?.amount || 0,
          pension: empPayroll.deductions?.find(d => d.type === 'pension')?.amount || 0,
          pensionDetails: {
            employeeContribution: empPayroll.deductions?.find(d => d.type === 'pension')?.amount || 0,
            employerContribution: empPayroll.deductions?.find(d => d.type === 'pension')?.employerMatch || 0,
            totalContribution: (empPayroll.deductions?.find(d => d.type === 'pension')?.amount || 0) +
                              (empPayroll.deductions?.find(d => d.type === 'pension')?.employerMatch || 0)
          },
          medicalAid: 0, // Add if you have medical aid
          medicalAidDetails: {
            employeeContribution: 0,
            employerContribution: 0,
            dependents: 0,
            taxCredits: 0
          },
          loans: empPayroll.deductions?.find(d => d.type === 'loan')?.amount || 0,
          other: empPayroll.deductions
            ?.filter(d => !['paye', 'uif', 'pension', 'medical_aid', 'loan'].includes(d.type))
            .reduce((sum, d) => sum + d.amount, 0) || 0,
          total: empPayroll.totals.deductions
        },
        
        // Employer contributions
        employerContributions: {
          pension: empPayroll.deductions?.find(d => d.type === 'pension')?.employerMatch || 0,
          uif: empPayroll.deductions?.find(d => d.type === 'uif')?.employerMatch || 0,
          sdl: empPayroll.totals.sdl || 0,
          other: 0,
          total: empPayroll.totals.employerContributions || 0
        },
        
        // Final totals
        totals: {
          gross: empPayroll.totals.gross,
          taxable: empPayroll.totals.taxable,
          deductions: empPayroll.totals.deductions,
          net: empPayroll.totals.net,
          costToCompany: empPayroll.totals.costToCompany
        },
        
        // Year to date (would need to aggregate from previous payslips)
        ytd: {
          gross: empPayroll.taxCalculation?.ytdEarnings || 0,
          taxable: empPayroll.taxCalculation?.ytdEarnings || 0,
          tax: empPayroll.taxCalculation?.ytdTax || 0,
          net: 0, // Calculate from previous payslips
          pension: empPayroll.calculations?.ytdPension || 0,
          uif: empPayroll.calculations?.ytdUIF || 0
        },
        
        // Tax details
        taxDetails: {
          taxYear: payrun.taxYear?.assessmentYear,
          taxMonth: taxMonth,
          annualEquivalent: empPayroll.taxCalculation?.annualEquivalent,
          taxBracket: empPayroll.taxCalculation?.taxBracket?.description || empPayroll.taxCalculation?.taxBracket,
          effectiveRate: empPayroll.taxCalculation?.effectiveRate,
          rebatesApplied: empPayroll.taxCalculation?.rebates
        },
        
        // Integration references
        references: {
          timesheets: empPayroll.timesheets?.map(t => t.timesheetId) || [],
          leaveRecords: empPayroll.leaveImpacts?.map(l => l.leaveId) || [],
          overtimeRecords: empPayroll.overtimeDetails?.map(o => o.overtimeId) || []
        },
        
        // Delivery status (will be updated later when sending)
        delivery: {
          emailSent: false,
          smsSent: false,
          portalAvailable: true
        },
        
        // Status
        status: 'final',
        
        // Auto-generate access code via pre-save hook
      });

      await payslip.save();
      payslips.push(payslip);
    }

    // Update payrun status
    payrun.status = 'processed';
    payrun.processedBy = req.user._id;
    payrun.processedAt = new Date();
    payrun.stages.paymentProcessing = {
      completed: true,
      at: new Date(),
      by: req.user._id
    };

    await payrun.save();

    // Create audit log
    await AuditLog.create({
      action: 'payrun_processed',
      user: req.user._id,
      company: payrun.company,
      details: { 
        payrunId: payrun._id, 
        payslipsGenerated: payslips.length,
        totalNet: payrun.totals.totalNet,
        summary: processingSummary
      }
    });

    // Return success response with summary
    res.json({
      message: 'Payrun processed successfully',
      summary: {
        payrunId: payrun._id,
        payrunName: payrun.name,
        period: {
          start: payrun.payPeriod.startDate,
          end: payrun.payPeriod.endDate,
          payDate: payrun.payPeriod.payDate
        },
        totals: payrun.totals,
        payslipsGenerated: payslips.length,
        employeesWithData: processingSummary
      },
      payslips: payslips.map(p => ({
        id: p._id,
        employee: p.employee,
        accessCode: p.accessCode, // Return access codes for employees
        total: p.totals.net
      }))
    });

  } catch (error) {
    console.error('Processing error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/**
 * NEW: Generate EMP501 reconciliation
 */
const generateEMP501 = async (req, res) => {
  try {
    const { year } = req.query;
    const companyId = req.user.company;

    const startDate = `${year}-03-01`; // Tax year starts March 1
    const endDate = `${parseInt(year) + 1}-02-28`;

    const payruns = await Payrun.find({
      company: companyId,
      'taxYear.year': parseInt(year),
      status: { $in: ['processed', 'paid'] }
    }).populate({ path: 'employees.employee', select: EMP_POPULATE_SELECT });

    if (payruns.length === 0) {
      return res.status(404).json({ message: 'No processed payruns found for tax year' });
    }

    const emp501Data = calculator.generateEMP501(payruns);

    // Store in payrun compliance
    for (const payrun of payruns) {
      payrun.compliance.emp501Generated = true;
      payrun.compliance.emp501File = `EMP501_${year}_${companyId}.json`;
      await payrun.save();
    }

    res.json({
      message: 'EMP501 generated successfully',
      taxYear: emp501Data.taxYear,
      summary: emp501Data.summary,
      certificates: emp501Data.certificates,
      fileName: `EMP501_${year}_${companyId}.json`
    });

  } catch (error) {
    console.error('EMP501 generation error:', error);
    res.status(500).json({ message: 'Failed to generate EMP501', error: error.message });
  }
};
    
/**
 * NEW: Get SARS tax info
 */
const getSARSTaxInfo = async (req, res) => {
  try {
    await sarsTaxService.initialize();
    const taxData = sarsTaxService.getCurrentTaxData();
    
    res.json({
      currentTaxYear: taxData.year,
      assessmentYear: taxData.assessmentYear,
      lastUpdated: taxData.lastUpdated,
      isStale: taxData.isStale,
      nextUpdateDue: taxData.nextUpdateDue,
      taxBrackets: taxData.taxBrackets,
      rebates: taxData.rebates,
      thresholds: taxData.thresholds,
      medicalCredits: taxData.medicalCredits,
      uif: taxData.uif,
      sdl: taxData.sdl
    });

  } catch (error) {
    res.status(500).json({ message: 'Failed to get tax info', error: error.message });
  }
};

/**
 * NEW: Force refresh SARS tax data
 */
const refreshSARSTaxData = async (req, res) => {
  try {
    const refreshed = await sarsTaxService.forceRefresh();
    res.json({
      message: 'SARS tax data refreshed',
      taxYear: refreshed.year,
      assessmentYear: refreshed.assessmentYear,
      lastUpdated: refreshed.lastUpdated
    });
  } catch (error) {
    res.status(500).json({ message: 'Refresh failed', error: error.message });
  }
};

/**
 * ENHANCED: Export functions with better error handling
 */
const exportEFT = async (req, res) => {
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
    const eft = await svc.generateBankEFT(payrun, 'standard');

    res.setHeader('Content-Disposition', `attachment; filename="${eft.filename}"`);
    res.setHeader('Content-Type', 'text/plain');
    res.send(eft.content);

  } catch (error) {
    console.error('EFT export error:', error);
    res.status(500).json({ message: 'Export failed', error: error.message });
  }
};
    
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

    res.setHeader('Content-Disposition', `attachment; filename="${csv.filename}"`);
    res.setHeader('Content-Type', 'text/csv');
    res.send(csv.content);

  } catch (error) {
    console.error('CSV export error:', error);
    res.status(500).json({ message: 'Export failed', error: error.message });
  }
};

/**
 * ENHANCED: Disburse with fraud check and validation
 */
const disburseWallets = async (req, res) => {
  try {
    const payrunId = req.params.id;
    if (!payrunId) return res.status(400).json({ message: 'Payrun ID required' });

    const payrun = await Payrun.findById(payrunId)
      .populate({ path: 'employees.employee', select: EMP_POPULATE_SELECT });

    if (!payrun) return res.status(404).json({ message: 'Payrun not found' });

    if (!validStatuses.includes('processed', 'on_going')) {
      return res.status(400).json({ 
        message: 'Payrun must be processed',
        currentStatus: payrun.status 
      });
    }

    // Verify totals match calculated
    const calculatedNet = payrun.totals.totalNet;
    const employeeNetSum = payrun.employees.reduce((sum, e) => sum + e.totals.net, 0);
    
    if (Math.abs(calculatedNet - employeeNetSum) > 0.01) {
      return res.status(400).json({
        message: 'Payrun totals mismatch. Please recalculate.',
        calculated: calculatedNet,
        sum: employeeNetSum
      });
    }

    const ipAddress = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip || '0.0.0.0';
    
    // ✅ Make sure req.user exists
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: 'User not authenticated, try again please' });
    }

    const svc = new PaymentService();
    const result = await svc.processDisbursement(payrun, req.user._id, ipAddress);

    // Update payrun status
    payrun.status = 'on_going';
    await payrun.save();

    res.json({
      message: 'Disbursement processed',
      result
    });

  } catch (error) {
    console.error('Disbursement error:', error);
    res.status(500).json({ message: 'Disbursement failed', error: error.message });
  }
};
   
/**
 * Update feature flags
 */
const updateFeatureFlags = async (req, res) => {
  try {
    const { timesheets, leave, overtime } = req.body;
    
    calculator.updateFeatureFlags({
      timesheets,
      leave,
      overtime
    });
    
    res.json({
      message: 'Feature flags updated successfully',
      featureFlags: calculator.featureFlags
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update feature flags', error: error.message });
  }
};

/**
 * Toggle timesheet integration
 */
const toggleTimesheets = async (req, res) => {
  try {
    const { enabled } = req.body;
    calculator.setTimesheetEnabled(enabled);
    res.json({
      message: `Timesheet integration ${enabled ? 'enabled' : 'disabled'}`,
      featureFlags: calculator.featureFlags
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to toggle timesheets', error: error.message });
  }
};

/**
 * Toggle leave integration
 */
const toggleLeave = async (req, res) => {
  try {
    const { enabled } = req.body;
    calculator.setLeaveEnabled(enabled);
    res.json({
      message: `Leave integration ${enabled ? 'enabled' : 'disabled'}`,
      featureFlags: calculator.featureFlags
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to toggle leave', error: error.message });
  }
};

/**
 * Toggle overtime integration
 */
const toggleOvertime = async (req, res) => {
  try {
    const { enabled } = req.body;
    calculator.setOvertimeEnabled(enabled);
    res.json({
      message: `Overtime integration ${enabled ? 'enabled' : 'disabled'}`,
      featureFlags: calculator.featureFlags
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to toggle overtime', error: error.message });
  }
};

/**
 * Configure leave types
 */
const configureLeaveTypes = async (req, res) => {
  try {
    const { paidTypes, unpaidTypes } = req.body;
    calculator.configureLeaveTypes(paidTypes, unpaidTypes);
    res.json({
      message: 'Leave types configured successfully',
      featureFlags: calculator.featureFlags
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to configure leave types', error: error.message });
  }
};

/**
 * Configure overtime rates
 */
const configureOvertimeRates = async (req, res) => {
  try {
    const { overtimeRate, publicHolidayRate, weekendRate } = req.body;
    calculator.configureOvertimeRates({
      overtimeRate,
      publicHolidayRate,
      weekendRate
    });
    res.json({
      message: 'Overtime rates configured successfully',
      featureFlags: calculator.featureFlags
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to configure overtime rates', error: error.message });
  }
};

/**
 * Get current feature flags
 */
const getFeatureFlags = async (req, res) => {
  res.json({
    featureFlags: calculator.featureFlags
  });
};

// Export all functions
module.exports = {
  getPayruns,
  getPayrun,
  createPayrun,
  deletePayrun,
  calculatePayrun,
  recalculateEmployee,
  refreshIntegrationData,
  submitForApproval,
  approvePayrun,
  processPayrun,
  generateEMP501,
  getSARSTaxInfo,
  refreshSARSTaxData,
  exportEFT,
  exportBatchCSV,
  disburseWallets,
  markPaid,
  checkAvailability,
  updateFeatureFlags,
  toggleTimesheets,
  toggleLeave,
  toggleOvertime,
  configureLeaveTypes,
  configureOvertimeRates,
  getFeatureFlags
};