const mongoose = require('mongoose');
const Attendance = require('../models/Attendance');
const Overtime = require('../models/Overtime');
const Timesheet = require('../models/Timesheet');
const Holiday = require('../models/Holiday');
const AttendanceService = require('../services/attendance.service');
const { format, differenceInMinutes, parseISO, startOfWeek, endOfWeek, eachDayOfInterval } = require('date-fns');

// ==================== EMPLOYEE ENDPOINTS ====================

/**
 * Clock In
 * POST /api/attendance/clock-in
 */
const clockIn = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { deviceInfo, location } = req.body;
    const employeeId = req.user._id;
    const companyId = req.user.company;
    const workDate = format(new Date(), 'yyyy-MM-dd');
    
    const service = new AttendanceService(companyId, employeeId);
    
    // Find or create attendance with transaction
    let attendance = await Attendance.findOne({
      employee: employeeId,
      company: companyId,
      workDate
    }).session(session);
    
    if (!attendance) {
      attendance = await Attendance.create([{
        employee: employeeId,
        company: companyId,
        workDate,
        shifts: [],
        summary: { status: 'present' }
      }], { session });
      attendance = attendance[0];
    }
    
    // Check for open shift
    const hasOpenShift = attendance.shifts.some(s => 
      s.status === 'open' || s.status === 'on_break'
    );
    
    if (hasOpenShift) {
      throw new Error('Already have an active shift');
    }
    
    // Get thresholds
    const thresholds = await service.getThresholds();
    
    // Create new shift
    const newShift = {
      checkIn: {
        timestamp: new Date(),
        deviceInfo,
        location: location ? {
          type: 'Point',
          coordinates: location.coordinates,
          accuracy: location.accuracy
        } : undefined
      },
      status: 'open',
      lateThreshold: thresholds.lateThreshold
    };

    // Atomic push operation
    await Attendance.updateOne(
      { 
        _id: attendance._id,
      },
      { $push: { shifts: newShift } },
      { session }
    );
    
    await session.commitTransaction();
    
    res.status(201).json({
      success: true,
      message: 'Clocked in successfully',
      data: {
        shiftId: newShift._id,
        timestamp: newShift.checkIn.timestamp,
        workDate
      }
    });
    
  } catch (error) {
    await session.abortTransaction();
    res.status(400).json({
      success: false,
      message: error.message
    });
  } finally {
    session.endSession();
  }
};

/**
 * Clock Out
 * POST /api/attendance/clock-out
 */
const clockOut = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { deviceInfo, location } = req.body;
    const employeeId = req.user._id;
    const companyId = req.user.company;
    const workDate = format(new Date(), 'yyyy-MM-dd');
    
    const service = new AttendanceService(companyId, employeeId);
    
    // Find attendance
    const attendance = await Attendance.findOne({
      employee: employeeId,
      company: companyId,
      workDate
    }).session(session);
    
    if (!attendance) {
      throw new Error('No attendance record found');
    }
    
    // Find open shift
    const openShift = attendance.shifts.find(s => s.status === 'open');
    if (!openShift) {
      throw new Error('No open shift found');
    }
        
    // Get holidays
    const holidays = await service.getHolidays(workDate);
    
    // Calculate times
    const checkOutTime = new Date();
    const checkInTime = openShift.checkIn.timestamp;
    
    const totals = await service.calculateOvertime(
      checkInTime,
      checkOutTime,
      workDate,
      openShift._id
    );
    
    // FIRST APPROACH: Try direct update with positional operator
    const updateResult = await Attendance.updateOne(
      {
        _id: attendance._id,
        'shifts._id': openShift._id
      },
      {
        $set: {
          'shifts.$.checkOut': {
            timestamp: checkOutTime,
            deviceInfo,
            location: location ? {
              type: 'Point',
              coordinates: location.coordinates,
              accuracy: location.accuracy
            } : undefined
          },
          'shifts.$.status': 'completed',
          'shifts.$.regularMinutes': totals.regularMinutes,
          'shifts.$.overtimeMinutes': totals.overtimeMinutes,
          'shifts.$.totalMinutes': totals.totalMinutes,
          'shifts.$.breakMinutes': openShift.breakMinutes || 0,
          'shifts.$.isWeekend': totals.isWeekend,
          'shifts.$.isHoliday': totals.isHoliday
        }
      },
      { session }
    );
        
    if (updateResult.modifiedCount === 0) {
      throw new Error('Failed to update shift - shift may not exist');
    }
        
    // Create overtime record if applicable
    if (totals.overtimeMinutes > 0) {
      await service.createOvertimeRecord({
        workDate,
        shiftId: openShift._id,
        overtimeMinutes: totals.overtimeMinutes,
        type: totals.type,
        rate: totals.rate,
        isWeekend: totals.isWeekend,
        isHoliday: totals.isHoliday
      });
    }
    
    await session.commitTransaction();
    
    // Fetch the updated shift to confirm
    const updatedAttendance = await Attendance.findById(attendance._id).session(session);
    const updatedShift = updatedAttendance.shifts.id(openShift._id);
    
    res.json({
      success: true,
      message: 'Clocked out successfully',
      data: {
        shiftId: openShift._id,
        checkOut: checkOutTime,
        regularHours: Math.round(totals.regularMinutes / 60 * 10) / 10,
        overtimeHours: Math.round(totals.overtimeMinutes / 60 * 10) / 10,
        totalHours: Math.round(totals.totalMinutes / 60 * 10) / 10,
        breakHours: Math.round((updatedShift.breakMinutes || 0) / 60 * 10) / 10
      }
    });
    
  } catch (error) {
    await session.abortTransaction();
    console.error('Error in clockOut:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  } finally {
    session.endSession();
  }
};

/**
 * Start Break
 * POST /api/attendance/break/start
 */
const startBreak = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const employeeId = req.user._id;
    const companyId = req.user.company;
    const workDate = format(new Date(), 'yyyy-MM-dd');
    
    const attendance = await Attendance.findOne({
      employee: employeeId,
      company: companyId,
      workDate
    }).session(session);
    
    if (!attendance) {
      throw new Error('No attendance record found');
    }
    
    const openShift = attendance.shifts.find(s => s.status === 'open');
    if (!openShift) {
      throw new Error('No open shift found');
    }
    
    if (openShift.status === 'on_break') {
      throw new Error('Already on break');
    }
    
    // Update shift status to on_break and add break start
    await Attendance.updateOne(
      { 
        _id: attendance._id, 
       'shifts._id': openShift._id 
      },
      {
        $push: { 'shifts.$.breaks': { 
          start: { timestamp: new Date() } },
          end: null  // Explicitly set end to null
        },
        $set: { 'shifts.$.status': 'on_break' }
      },
      { session }
    );
    
    // refetch updated attendance to return correct status
    const updatedAttendance = await Attendance.findOne({ _id: attendance._id }).session(session);

    const updatedShift = updatedAttendance.shifts.id(openShift._id);
    const activeBreak = updatedShift.breaks.find(b => b.start?.timestamp && !b.end?.timestamp);
    
    await session.commitTransaction();

    res.json({
      success: true,
      message: 'Break started',
      data: {
        breakId: activeBreak?._id,
        startedAt: activeBreak?.start?.timestamp,
        status: 'on_break',
        shiftId: updatedShift._id
      }
    });
    
  } catch (error) {
    await session.abortTransaction();
    res.status(400).json({
      success: false,
      message: error.message
    });
  } finally {
    session.endSession();
  }
};

/**
 * End Break
 * POST /api/attendance/break/end
 */
const endBreak = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const employeeId = req.user._id;
    const companyId = req.user.company;
    const workDate = format(new Date(), 'yyyy-MM-dd');
    
    const attendance = await Attendance.findOne({
      employee: employeeId,
      company: companyId,
      workDate
    }).session(session);
    
    if (!attendance) {
      throw new Error('No attendance record found');
    }
    
    const openShift = attendance.shifts.find(s => s.status === 'on_break');
    if (!openShift) {
      throw new Error('No shift with active break found');
    }
    
    // Find active break (has start timestamp but no end timestamp)
    const activeBreak = openShift.breaks.find(b => 
      b.start && b.start.timestamp && (!b.end || !b.end.timestamp)
    );
    
    if (!activeBreak) {
      throw new Error('No active break found');
    }
    
    const breakEndTime = new Date();
    const breakDuration = differenceInMinutes(
      breakEndTime,
      activeBreak.start.timestamp
    );
    
    // Update the specific break and shift status
    await Attendance.updateOne(
      {
        _id: attendance._id,
        'shifts._id': openShift._id
      },
      {
        $set: {
          'shifts.$.status': 'open', // Change shift status back to open
          'shifts.$.breaks.$[break].end': { timestamp: breakEndTime },
          'shifts.$.breaks.$[break].duration': breakDuration
        },
        $inc: {
          'shifts.$.breakMinutes': breakDuration
        }
      },
      {
        session,
        arrayFilters: [{ 'break._id': activeBreak._id }]
      }
    );
    
    await session.commitTransaction();
    
    // Fetch updated attendance for response
    const updatedAttendance = await Attendance.findOne({ _id: attendance._id }).session(session);
    const updatedShift = updatedAttendance.shifts.id(openShift._id);
    const endedBreak = updatedShift.breaks.id(activeBreak._id);
    
    res.json({
      success: true,
      message: 'Break ended',
      data: {
        breakId: endedBreak._id,
        breakDuration: Math.round(breakDuration / 60 * 10) / 10, // hours
        startedAt: endedBreak.start.timestamp,
        endedAt: endedBreak.end.timestamp,
        shiftId: updatedShift._id,
        shiftStatus: updatedShift.status
      }
    });
    
  } catch (error) {
    await session.abortTransaction();
    console.error('Error in endBreak:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  } finally {
    session.endSession();
  }
};


/**
 * Get My Attendance
 * GET /api/attendance/my-attendance
 */
const getMyAttendance = async (req, res) => {
  try {
    const { month, year, startDate, endDate } = req.query;
    const employeeId = req.user._id;
    const companyId = req.user.company;
    
    let query = { employee: employeeId, company: companyId };
    
    // Date range handling
    if (startDate && endDate) {
      query.workDate = { $gte: startDate, $lte: endDate };
    } else if (month && year) {
      const lastDay = new Date(year, month, 0).getDate();
      const start = `${year}-${String(month).padStart(2, '0')}-01`;
      const end = `${year}-${String(month).padStart(2, '0')}-${lastDay}`;
      query.workDate = { $gte: start, $lte: end };
    } else {
      const now = new Date();
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      const start = format(firstDay, 'yyyy-MM-dd');
      const end = format(lastDay, 'yyyy-MM-dd');
      query.workDate = { $gte: start, $lte: end };
    }
    
    const attendance = await Attendance.find(query)
      .sort({ workDate: -1 })
      .populate('metadata.createdBy', 'firstName lastName')
      .populate('metadata.updatedBy', 'firstName lastName');
    
    // Get overtime for same period
    let overtime = [];
    if (mongoose.models.Overtime) {
      overtime = await Overtime.find({
        employee: employeeId,
        company: companyId,
        workDate: query.workDate
      }).sort({ workDate: -1 });
    }
    
    // Initialize summary
    const summary = {
      totalDays: attendance.length,
      totalPresent: 0,
      totalAbsent: 0,
      totalLate: 0,
      totalEarly: 0,
      totalHolidays: 0,
      totalWeekends: 0,
      totalRegularHours: 0,
      totalOvertimeHours: 0,
      totalHours: 0,
      totalBreakHours: 0
    };
    
    const now = new Date();
    
    // Format response and calculate real-time totals
    const formattedAttendance = attendance.map(a => {
      const shifts = Array.isArray(a.shifts) ? a.shifts : [];
      
      // Calculate per-day totals from shifts
      let dayRegularMinutes = 0;
      let dayOvertimeMinutes = 0;
      let dayTotalMinutes = 0;
      let dayBreakMinutes = 0;
      let hasOpenShift = false;
      
      const formattedShifts = shifts.map(s => {
        // Calculate shift totals - for open shifts, calculate from checkIn to now
        let regularMinutes = s.regularMinutes || 0;
        let overtimeMinutes = s.overtimeMinutes || 0;
        let totalMinutes = s.totalMinutes || 0;
        let breakMinutes = s.breakMinutes || 0;
        
        // If shift is open or on_break, calculate current duration
        if ((s.status === 'open' || s.status === 'on_break') && s.checkIn?.timestamp) {
          const shiftStart = new Date(s.checkIn.timestamp);
          const currentEnd = s.checkOut?.timestamp ? new Date(s.checkOut.timestamp) : now;
          totalMinutes = differenceInMinutes(currentEnd, shiftStart);
          
          // Subtract break minutes from total to get regular minutes
          // This is simplified - you might want more sophisticated logic
          regularMinutes = totalMinutes - breakMinutes;
          
          hasOpenShift = true;
        }
        
        const regularHours = Math.round((regularMinutes / 60) * 10) / 10;
        const overtimeHours = Math.round((overtimeMinutes / 60) * 10) / 10;
        const totalHours = Math.round((totalMinutes / 60) * 10) / 10;
        const breakHours = Math.round((breakMinutes / 60) * 10) / 10;
        
        // Accumulate day totals
        dayRegularMinutes += regularMinutes;
        dayOvertimeMinutes += overtimeMinutes;
        dayTotalMinutes += totalMinutes;
        dayBreakMinutes += breakMinutes;
        
        return {
          shiftId: s._id,
          checkIn: s.checkIn?.timestamp ? format(s.checkIn.timestamp, 'HH:mm') : null,
          checkInTimestamp: s.checkIn?.timestamp || null,
          checkOut: s.checkOut?.timestamp ? format(s.checkOut.timestamp, 'HH:mm') : null,
          checkOutTimestamp: s.checkOut?.timestamp || null,
          regularHours,
          overtimeHours,
          totalHours,
          breakHours,
          breaks: Array.isArray(s.breaks) ? s.breaks.map(b => ({
            breakId: b._id,
            start: b.start?.timestamp ? format(b.start.timestamp, 'HH:mm') : null,
            startTimestamp: b.start?.timestamp || null,
            end: b.end?.timestamp ? format(b.end.timestamp, 'HH:mm') : null,
            endTimestamp: b.end?.timestamp || null,
            duration: b.duration ? Math.round((b.duration / 60) * 10) / 10 : 0
          })) : [],
          status: s.status || 'unknown',
          isWeekend: s.isWeekend || false,
          isHoliday: s.isHoliday || false,
          isCurrentShift: s.status === 'open' || s.status === 'on_break'
        };
      });
      
      // Determine day status
      let dayStatus = 'absent';
      if (shifts.length > 0) {
        if (hasOpenShift) {
          dayStatus = 'present (active)';
        } else {
          dayStatus = 'present';
        }
      }
      
      // Update summary counts
      if (shifts.length > 0) {
        summary.totalPresent++;
      } else {
        summary.totalAbsent++;
      }
      
      summary.totalRegularHours += dayRegularMinutes / 60;
      summary.totalOvertimeHours += dayOvertimeMinutes / 60;
      summary.totalHours += dayTotalMinutes / 60;
      summary.totalBreakHours += dayBreakMinutes / 60;
      
      return {
        attendanceId: a._id,
        workDate: a.workDate,
        dayOfWeek: a.workDate ? format(parseISO(a.workDate), 'EEEE') : null,
        shifts: formattedShifts,
        summary: {
          status: dayStatus,
          totalHours: Math.round((dayTotalMinutes / 60) * 10) / 10,
          regularHours: Math.round((dayRegularMinutes / 60) * 10) / 10,
          overtimeHours: Math.round((dayOvertimeMinutes / 60) * 10) / 10,
          breakHours: Math.round((dayBreakMinutes / 60) * 10) / 10
        }
      };
    });
    
    // Round summary totals
    summary.totalRegularHours = Math.round(summary.totalRegularHours * 10) / 10;
    summary.totalOvertimeHours = Math.round(summary.totalOvertimeHours * 10) / 10;
    summary.totalHours = Math.round(summary.totalHours * 10) / 10;
    summary.totalBreakHours = Math.round(summary.totalBreakHours * 10) / 10;
    
    res.json({
      success: true,
      data: {
        period: {
          startDate: query.workDate.$gte,
          endDate: query.workDate.$lte
        },
        attendance: formattedAttendance,
        overtime: overtime || [],
        summary
      }
    });
    
  } catch (error) {
    console.error('Error in getMyAttendance:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Get My Timesheet
 * GET /api/attendance/my-timesheet
 */
const getMyTimesheet = async (req, res) => {
  try {
    const { weekStart } = req.query;
    const employeeId = req.user._id;
    const companyId = req.user.company;
    
    let weekStartDate;
    if (weekStart) {
      weekStartDate = parseISO(weekStart);
    } else {
      weekStartDate = startOfWeek(new Date(), { weekStartsOn: 1 }); // Monday
    }
    
    const weekEndDate = endOfWeek(weekStartDate, { weekStartsOn: 1 });
    
    const startStr = format(weekStartDate, 'yyyy-MM-dd');
    const endStr = format(weekEndDate, 'yyyy-MM-dd');
    
    // Try to find existing timesheet
    let timesheet = await Timesheet.findOne({
      employee: employeeId,
      company: companyId,
      weekStartDate: startStr
    });
    
    // If not found or outdated, generate new one
    if (!timesheet || timesheet.metadata.snapshotAt < new Date(Date.now() - 3600000)) {
      
      // Get attendance for the week
      const attendance = await Attendance.find({
        employee: employeeId,
        company: companyId,
        workDate: { $gte: startStr, $lte: endStr }
      }).sort({ workDate: 1 });
      
      // Get holidays
      const holidays = await Holiday.find({
        company: companyId,
        workDate: { $gte: startStr, $lte: endStr },
        isActive: true
      });
      
      // Generate days
      const days = [];
      const dateRange = eachDayOfInterval({ start: weekStartDate, end: weekEndDate });
      
      for (const date of dateRange) {
        const dateStr = format(date, 'yyyy-MM-dd');
        const dayAttendance = attendance.find(a => a.workDate === dateStr);
        const isHoliday = holidays.some(h => h.workDate === dateStr);
        const isWeekendDay = [0, 6].includes(date.getDay()); // 0 = Sunday, 6 = Saturday
        
        if (dayAttendance) {
          dayAttendance.shifts.forEach(shift => {
            days.push({
              workDate: dateStr,
              dayOfWeek: format(date, 'EEEE'),
              checkIn: shift.checkIn?.timestamp || null,
              checkOut: shift.checkOut?.timestamp || null,
              breakMinutes: shift.breakMinutes || 0,
              regularMinutes: shift.regularMinutes || 0,
              overtimeMinutes: shift.overtimeMinutes || 0,
              totalMinutes: shift.totalMinutes || 0,
              status: shift.status === 'completed' ? 
                (shift.isHoliday ? 'holiday' : shift.isWeekend ? 'weekend' : 'present') : 
                shift.status || 'absent',
              isWeekend: isWeekendDay,
              isHoliday,
              shiftId: shift._id
            });
          });
        } else {
          days.push({
            workDate: dateStr,
            dayOfWeek: format(date, 'EEEE'),
            checkIn: null,
            checkOut: null,
            breakMinutes: 0,
            regularMinutes: 0,
            overtimeMinutes: 0,
            totalMinutes: 0,
            status: isHoliday ? 'holiday' : isWeekendDay ? 'weekend' : 'absent',
            isWeekend: isWeekendDay,
            isHoliday,
            shiftId: null
          });
        }
      }
      
      // Calculate summary
      const summary = {
        totalRegularMinutes: days.reduce((sum, d) => sum + (d.regularMinutes || 0), 0),
        totalOvertimeMinutes: days.reduce((sum, d) => sum + (d.overtimeMinutes || 0), 0),
        totalMinutes: days.reduce((sum, d) => sum + (d.totalMinutes || 0), 0),
        totalBreakMinutes: days.reduce((sum, d) => sum + (d.breakMinutes || 0), 0),
        daysPresent: days.filter(d => d.status === 'present').length,
        daysAbsent: days.filter(d => d.status === 'absent').length,
        daysLate: days.filter(d => d.status === 'late').length,
        daysEarly: days.filter(d => d.status === 'early').length,
        weekendDays: days.filter(d => d.isWeekend).length,
        holidayDays: days.filter(d => d.isHoliday).length
      };
      
      // Update or create timesheet
      if (timesheet) {
        timesheet.days = days;
        timesheet.summary = summary;
        timesheet.metadata.snapshotAt = new Date();
        await timesheet.save();
      } else {
        timesheet = await Timesheet.create({
          employee: employeeId,
          company: companyId,
          weekStartDate: startStr,
          weekEndDate: endStr,
          days,
          summary,
          status: 'draft',
          metadata: {
            snapshotAt: new Date(),
            isLatest: true
          }
        });
      }
    }
    
    // Convert to plain object and then format
    const timesheetObj = timesheet.toObject();
    
    // Format response
    const formattedDays = timesheetObj.days.map(day => ({
      workDate: day.workDate,
      dayOfWeek: day.dayOfWeek,
      checkIn: day.checkIn ? format(day.checkIn, 'HH:mm') : null,
      checkOut: day.checkOut ? format(day.checkOut, 'HH:mm') : null,
      regularHours: Math.round((day.regularMinutes || 0) / 60 * 10) / 10,
      overtimeHours: Math.round((day.overtimeMinutes || 0) / 60 * 10) / 10,
      totalHours: Math.round((day.totalMinutes || 0) / 60 * 10) / 10,
      breakHours: Math.round((day.breakMinutes || 0) / 60 * 10) / 10,
      status: day.status,
      isWeekend: day.isWeekend,
      isHoliday: day.isHoliday,
      shiftId: day.shiftId
    }));
    
    res.json({
      success: true,
      data: {
        weekStart: timesheetObj.weekStartDate,
        weekEnd: timesheetObj.weekEndDate,
        days: formattedDays,
        summary: {
          totalRegularHours: Math.round((timesheetObj.summary?.totalRegularMinutes || 0) / 60 * 10) / 10,
          totalOvertimeHours: Math.round((timesheetObj.summary?.totalOvertimeMinutes || 0) / 60 * 10) / 10,
          totalHours: Math.round((timesheetObj.summary?.totalMinutes || 0) / 60 * 10) / 10,
          totalBreakHours: Math.round((timesheetObj.summary?.totalBreakMinutes || 0) / 60 * 10) / 10,
          daysPresent: timesheetObj.summary?.daysPresent || 0,
          daysAbsent: timesheetObj.summary?.daysAbsent || 0,
          daysLate: timesheetObj.summary?.daysLate || 0,
          daysEarly: timesheetObj.summary?.daysEarly || 0,
          weekendDays: timesheetObj.summary?.weekendDays || 0,
          holidayDays: timesheetObj.summary?.holidayDays || 0
        },
        status: timesheetObj.status
      }
    });
    
  } catch (error) {
    console.error('Timesheet error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Get My Overtime
 * GET /api/attendance/my-overtime
 */
const getMyOvertime = async (req, res) => {
  try {
    const { month, year, status } = req.query;
    const employeeId = req.user._id;
    const companyId = req.user.company;
    
    let query = { employee: employeeId, company: companyId };
    
    if (month && year) {
      const start = `${year}-${String(month).padStart(2, '0')}-01`;
      const end = `${year}-${String(month).padStart(2, '0')}-31`;
      query.workDate = { $gte: start, $lte: end };
    }
    
    if (status) {
      query.status = status;
    }
    
    const overtime = await Overtime.find(query)
      .sort({ workDate: -1 })
      .populate('approvedBy', 'firstName lastName');
    
    // Calculate summary
    const summary = {
      total: overtime.length,
      pending: overtime.filter(o => o.status === 'pending').length,
      approved: overtime.filter(o => o.status === 'approved').length,
      rejected: overtime.filter(o => o.status === 'rejected').length,
      autoCalculated: overtime.filter(o => o.status === 'auto_calculated').length,
      totalHours: Math.round(overtime.reduce((sum, o) => sum + o.minutes, 0) / 60 * 10) / 10,
      pendingHours: Math.round(overtime.filter(o => o.status === 'pending').reduce((sum, o) => sum + o.minutes, 0) / 60 * 10) / 10,
      approvedHours: Math.round(overtime.filter(o => o.status === 'approved').reduce((sum, o) => sum + o.minutes, 0) / 60 * 10) / 10,
      weekdayHours: Math.round(overtime.filter(o => o.type === 'weekday').reduce((sum, o) => sum + o.minutes, 0) / 60 * 10) / 10,
      weekendHours: Math.round(overtime.filter(o => o.type === 'weekend').reduce((sum, o) => sum + o.minutes, 0) / 60 * 10) / 10,
      holidayHours: Math.round(overtime.filter(o => o.type === 'holiday').reduce((sum, o) => sum + o.minutes, 0) / 60 * 10) / 10
    };
    
    // Format response
    const formattedOvertime = overtime.map(o => ({
      _id: o._id,
      workDate: o.workDate,
      dayOfWeek: format(parseISO(o.workDate), 'EEEE'),
      minutes: o.minutes,
      hours: Math.round(o.minutes / 60 * 10) / 10,
      type: o.type,
      rate: o.rate,
      startTime: o.startTime, 
      endTime: o.endTime,
      reason: o.reason,
      status: o.status,
      approvedBy: o.approvedBy ? `${o.approvedBy.firstName} ${o.approvedBy.lastName}` : null,
      approvedAt: o.approvedAt,
      rejectionReason: o.rejectionReason,
      metadata: o.metadata
    }));
    
    res.json({
      success: true,
      data: {
        overtime: formattedOvertime,
        summary
      }
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Request Overtime
 * POST /api/attendance/overtime/request
 */
const requestOvertime = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { workDate, startTime, endTime, reason } = req.body;
    const employeeId = req.user._id;
    const companyId = req.user.company;
    
    const service = new AttendanceService(companyId, employeeId);
    
    // Parse times
    const startDateTime = parseISO(`${workDate}T${startTime}`);
    const endDateTime = parseISO(`${workDate}T${endTime}`);
    
    // Calculate minutes
    const minutes = differenceInMinutes(endDateTime, startDateTime);
    
    if (minutes <= 0) {
      throw new Error('End time must be after start time');
    }
    
    // Check for existing overtime for this date
    const existingOvertime = await Overtime.findOne({
      employee: employeeId,
      company: companyId,
      workDate
    }).session(session);
    
    if (existingOvertime) {
      throw new Error('Overtime already requested for this date');
    }
    
    const attendance = await Attendance.findOne({
      employee: employeeId,
      company: companyId,
      workDate
    }).session(session);
    
    let shiftId = null;
    const openShift = attendance.shifts.find(s => s.status === 'open' || s.status === 'on_break');
    
    if (openShift) {
      shiftId = openShift._id;
    }

    // Determine type and rate
    const date = parseISO(workDate);
    const isWeekendDay = [0, 6].includes(date.getDay());
    const holidays = await service.getHolidays(workDate);
    const isHoliday = service.isHoliday(holidays);
    
    const type = isHoliday ? 'holiday' : isWeekendDay ? 'weekend' : 'weekday';
    const rate = type === 'weekday' ? 1.5 : 2;

    const overtime = await Overtime.create([{
      employee: employeeId,
      company: companyId,
      shiftId: shiftId,
      workDate,
      minutes,
      startTime,
      endTime,
      type,
      rate,
      reason,
      status: 'pending',
      metadata: {
        isAutoCalculated: false,
        isWeekend: isWeekendDay,
        isHoliday
      }
    }], { session });
    
    await session.commitTransaction();
    
    res.status(201).json({
      success: true,
      message: 'Overtime request submitted',
      data: {
        _id: overtime[0]._id,
        workDate,
        hours: Math.round(minutes / 60 * 10) / 10,
        type,
        rate,
        status: 'pending',
        shiftId: shiftId
      }
    });
    
  } catch (error) {
    await session.abortTransaction();
    res.status(400).json({
      success: false,
      message: error.message
    });
  } finally {
    session.endSession();
  }
};

/**
 * Manual Entry
 * POST /api/attendance/manual-entry
 */
const manualEntry = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { workDate, checkIn, checkOut, reason } = req.body;
    const employeeId = req.user._id;
    const companyId = req.user.company;
    
    const service = new AttendanceService(companyId, employeeId);
    
    // Check if attendance already exists
    const existingAttendance = await Attendance.findOne({
      employee: employeeId,
      company: companyId,
      workDate
    }).session(session);
    
    if (existingAttendance) {
      throw new Error('Attendance record already exists for this date');
    }
    
    // Parse times
    const checkInTime = parseISO(`${workDate}T${checkIn}`);
    const checkOutTime = parseISO(`${workDate}T${checkOut}`);
    
    // Calculate totals
    const totals = await service.calculateOvertime(
      checkInTime,
      checkOutTime,
      workDate,
      null
    );
    
    // Get thresholds for status
    const thresholds = await service.getThresholds();
    const holidays = await service.getHolidays(workDate);
    
    const status = service.determineShiftStatus(
      checkInTime,
      checkOutTime,
      thresholds,
      holidays
    );
    
    // Create attendance with manual entry flag
    const attendance = await Attendance.create([{
      employee: employeeId,
      company: companyId,
      workDate,
      shifts: [{
        checkIn: { timestamp: checkInTime },
        checkOut: { timestamp: checkOutTime },
        regularMinutes: totals.regularMinutes,
        overtimeMinutes: totals.overtimeMinutes,
        totalMinutes: totals.totalMinutes,
        breakMinutes: 0,
        status: 'completed',
        isWeekend: totals.isWeekend,
        isHoliday: totals.isHoliday
      }],
      summary: {
        totalRegularMinutes: totals.regularMinutes,
        totalOvertimeMinutes: totals.overtimeMinutes,
        totalMinutes: totals.totalMinutes,
        totalBreakMinutes: 0,
        status
      },
      metadata: {
        isManualEntry: true,
        manualEntryReason: reason,
        manualEntryApproved: false,
        createdBy: employeeId
      }
    }], { session });
    
    await session.commitTransaction();
    
    res.status(201).json({
      success: true,
      message: 'Manual entry submitted for approval',
      data: {
        _id: attendance[0]._id,
        workDate,
        checkIn,
        checkOut,
        totalHours: Math.round(totals.totalMinutes / 60 * 10) / 10,
        status
      }
    });
    
  } catch (error) {
    await session.abortTransaction();
    res.status(400).json({
      success: false,
      message: error.message
    });
  } finally {
    session.endSession();
  }
};

/**
 * Get Current Shift Status
 * GET /api/attendance/current-status
 */
const getCurrentShiftStatus = async (req, res) => {
  try {
    const employeeId = req.user._id;
    const companyId = req.user.company;
    const workDate = format(new Date(), 'yyyy-MM-dd');
    
    const attendance = await Attendance.findOne({
      employee: employeeId,
      company: companyId,
      workDate
    });
    
    if (!attendance) {
      return res.json({
        success: true,
        data: {
          isClockedIn: false,
          isOnBreak: false,
          hasOpenShift: false,
          message: 'Not clocked in today'
        }
      });
    }
    
    const openShift = attendance.shifts.find(s => 
      s.status === 'open' || s.status === 'on_break'
    );
    
    let activeBreak = null;
    if (openShift) {
      activeBreak = openShift.breaks.find(b => {
        // Must have a start with timestamp
        if (!b.start || !b.start.timestamp) return false;
        
        // Check if there's NO end timestamp (break is still active)
        const hasNoEndTimestamp = !b.end || !b.end.timestamp;
        
        return hasNoEndTimestamp;
      });
    }
    
    // Calculate current shift duration
    let currentShiftHours = 0;
    if (openShift) {
      const now = new Date();
      const minutes = differenceInMinutes(now, openShift.checkIn.timestamp);
      currentShiftHours = Math.round(minutes / 60 * 10) / 10;
    }
    
    // Calculate current break duration
    let currentBreakHours = 0;
    if (activeBreak) {
      const now = new Date();
      const minutes = differenceInMinutes(now, activeBreak.start.timestamp);
      currentBreakHours = Math.round(minutes / 60 * 10) / 10;
    }
    
    const responseData = {
      isClockedIn: !!openShift,
      hasOpenShift: !!openShift,
      isOnBreak: !!activeBreak,
      currentShift: openShift ? {
        shiftId: openShift._id,
        checkIn: format(openShift.checkIn.timestamp, 'HH:mm'),
        checkInTimestamp: openShift.checkIn.timestamp,
        currentShiftHours,
        regularHours: Math.round((openShift.regularMinutes || 0) / 60 * 10) / 10,
        overtimeHours: Math.round((openShift.overtimeMinutes || 0) / 60 * 10) / 10,
        breakHours: Math.round((openShift.breakMinutes || 0) / 60 * 10) / 10,
        status: openShift.status
      } : null,
      currentBreak: activeBreak ? {
        breakId: activeBreak._id,
        startedAt: format(activeBreak.start.timestamp, 'HH:mm'),
        startedAtTimestamp: activeBreak.start.timestamp,
        currentBreakHours,
        duration: Math.round(((activeBreak.duration || 0) / 60) * 10) / 10
      } : null
    };
    
    res.json({
      success: true,
      data: responseData
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Get All Attendance (Admin)
 * GET /api/attendance/admin/all
 */
const getAllAttendance = async (req, res) => {
  try {
    const { page = 1, limit = 20, startDate, endDate, employeeId, status } = req.query;
    const companyId = req.user.company;
    
    let query = { company: companyId };
    
    if (startDate && endDate) {
      query.workDate = { $gte: startDate, $lte: endDate };
    }
    
    if (employeeId) {
      query.employee = employeeId;
    }
    
    // Build aggregation pipeline for filtering
    let aggregationPipeline = [{ $match: query }];
    
    if (status) {
      aggregationPipeline.push({ $match: { 'summary.status': status } });
    }
    
    // Get total count before pagination
    const countPipeline = [...aggregationPipeline, { $count: 'total' }];
    const countResult = await Attendance.aggregate(countPipeline);
    const total = countResult[0]?.total || 0;
    
    // Get paginated attendance with populated employee
    aggregationPipeline.push(
      { $sort: { workDate: -1 } },
      { $skip: (page - 1) * limit },
      { $limit: parseInt(limit) }
    );
    
    const attendance = await Attendance.aggregate(aggregationPipeline);
    
    // Populate employee data manually since aggregate doesn't populate
    const employeeIds = [...new Set(attendance.map(a => a.employee.toString()))];
    const employees = await mongoose.model('User').find(
      { _id: { $in: employeeIds } },
      'firstName lastName employeeNumber department'
    ).lean();
    
    const employeeMap = employees.reduce((acc, emp) => {
      acc[emp._id.toString()] = emp;
      return acc;
    }, {});
    
    // Initialize summary
    const summary = {
      totalPresent: 0,
      totalAbsent: 0,
      totalLate: 0,
      totalEarly: 0,
      totalRegularHours: 0,
      totalOvertimeHours: 0,
      totalBreakHours: 0,
      totalHours: 0
    };
    
    const now = new Date();
    
    // Format response and calculate real-time totals
    const formattedAttendance = attendance.map(a => {
      const shifts = Array.isArray(a.shifts) ? a.shifts : [];
      const employee = employeeMap[a.employee.toString()];
      
      // Calculate per-day totals from shifts (same logic as getMyAttendance)
      let dayRegularMinutes = 0;
      let dayOvertimeMinutes = 0;
      let dayTotalMinutes = 0;
      let dayBreakMinutes = 0;
      let hasOpenShift = false;
      
      shifts.forEach(s => {
        let regularMinutes = s.regularMinutes || 0;
        let overtimeMinutes = s.overtimeMinutes || 0;
        let totalMinutes = s.totalMinutes || 0;
        let breakMinutes = s.breakMinutes || 0;
        
        // If shift is open or on_break, calculate current duration
        if ((s.status === 'open' || s.status === 'on_break') && s.checkIn?.timestamp) {
          const shiftStart = new Date(s.checkIn.timestamp);
          const currentEnd = s.checkOut?.timestamp ? new Date(s.checkOut.timestamp) : now;
          totalMinutes = differenceInMinutes(currentEnd, shiftStart);
          regularMinutes = totalMinutes - breakMinutes;
          hasOpenShift = true;
        }
        
        dayRegularMinutes += regularMinutes;
        dayOvertimeMinutes += overtimeMinutes;
        dayTotalMinutes += totalMinutes;
        dayBreakMinutes += breakMinutes;
      });
      
      // Determine day status
      let dayStatus = 'absent';
      if (shifts.length > 0) {
        if (hasOpenShift) {
          dayStatus = 'present (active)';
        } else {
          dayStatus = a.summary?.status || 'present';
        }
      }
      
      // Update summary counts (only count if matches status filter or no status filter)
      if (!status || dayStatus === status || (status === 'present' && dayStatus === 'present (active)')) {
        if (shifts.length > 0) {
          summary.totalPresent++;
        } else {
          summary.totalAbsent++;
        }
        
        if (dayStatus === 'late') summary.totalLate++;
        if (dayStatus === 'early') summary.totalEarly++;
        
        summary.totalRegularHours += dayRegularMinutes / 60;
        summary.totalOvertimeHours += dayOvertimeMinutes / 60;
        summary.totalHours += dayTotalMinutes / 60;
        summary.totalBreakHours += dayBreakMinutes / 60;
      }
      
      return {
        _id: a._id,
        employee: employee ? {
          _id: employee._id,
          firstName: employee.firstName,
          lastName: employee.lastName,
          employeeNumber: employee.employeeNumber,
          department: employee.department
        } : null,
        workDate: a.workDate,
        dayOfWeek: format(parseISO(a.workDate), 'EEEE'),
        shifts: shifts.length,
        summary: {
          status: dayStatus,
          totalHours: Math.round((dayTotalMinutes / 60) * 10) / 10,
          regularHours: Math.round((dayRegularMinutes / 60) * 10) / 10,
          overtimeHours: Math.round((dayOvertimeMinutes / 60) * 10) / 10,
          breakHours: Math.round((dayBreakMinutes / 60) * 10) / 10
        },
        isManualEntry: a.metadata?.isManualEntry || false,
        manualEntryApproved: a.metadata?.manualEntryApproved || false
      };
    });
    
    // Round summary totals
    summary.totalRegularHours = Math.round(summary.totalRegularHours * 10) / 10;
    summary.totalOvertimeHours = Math.round(summary.totalOvertimeHours * 10) / 10;
    summary.totalHours = Math.round(summary.totalHours * 10) / 10;
    summary.totalBreakHours = Math.round(summary.totalBreakHours * 10) / 10;
    
    res.json({
      success: true,
      data: {
        attendance: formattedAttendance,
        summary
      },
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        limit: parseInt(limit)
      }
    });
    
  } catch (error) {
    console.error('Error in getAllAttendance:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Approve Manual Entry (Admin)
 * PATCH /api/attendance/admin/manual/:id/approve
 */
const approveManualEntry = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { id } = req.params;
    const companyId = req.user.company;
    
    const attendance = await Attendance.findOne({
      _id: id,
      company: companyId
    }).session(session);
    
    if (!attendance) {
      throw new Error('Attendance record not found');
    }
    
    if (!attendance.metadata.isManualEntry) {
      throw new Error('This is not a manual entry record');
    }
    
    if (attendance.metadata.manualEntryApproved) {
      throw new Error('Manual entry already approved');
    }
    
    attendance.metadata.manualEntryApproved = true;
    attendance.metadata.manualEntryApprovedBy = req.user._id;
    attendance.metadata.manualEntryApprovedAt = new Date();
    
    await attendance.save({ session });
    
    await session.commitTransaction();
    
    res.json({
      success: true,
      message: 'Manual entry approved successfully'
    });
    
  } catch (error) {
    await session.abortTransaction();
    res.status(400).json({
      success: false,
      message: error.message
    });
  } finally {
    session.endSession();
  }
};

/**
 * Reject Manual Entry (Admin)
 * DELETE /api/attendance/admin/manual/:id/reject
 */
const rejectManualEntry = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const companyId = req.user.company;
    
    const attendance = await Attendance.findOne({
      _id: id,
      company: companyId
    }).session(session);
    
    if (!attendance) {
      throw new Error('Attendance record not found');
    }
    
    await Attendance.deleteOne({ _id: id }).session(session);
    
    await session.commitTransaction();
    
    res.json({
      success: true,
      message: 'Manual entry rejected and deleted',
      data: { rejectionReason: reason }
    });
    
  } catch (error) {
    await session.abortTransaction();
    res.status(400).json({
      success: false,
      message: error.message
    });
  } finally {
    session.endSession();
  }
};

/**
 * Get Overtime Requests (Admin)
 * GET /api/attendance/admin/overtime
 */
const getOvertimeRequests = async (req, res) => {
  try {
    const { status, page = 1, limit = 20, startDate, endDate } = req.query;
    const companyId = req.user.company;
    
    let query = { company: companyId };
    
    if (status) {
      query.status = status;
    } else {
      query.status = { $in: ['pending', 'auto_calculated'] };
    }
    
    if (startDate && endDate) {
      query.workDate = { $gte: startDate, $lte: endDate };
    }
    
    const overtime = await Overtime.find(query)
      .populate('employee', 'firstName lastName employeeNumber department')
      .sort({ workDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Overtime.countDocuments(query);
    
    // Get summary
    const summary = await Overtime.aggregate([
      { $match: { company: companyId, status: { $in: ['pending', 'auto_calculated'] } } },
      { $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalMinutes: { $sum: '$minutes' }
      }}
    ]);
    
    // Format response
    const formattedOvertime = overtime.map(o => ({
      _id: o._id,
      employee: o.employee,
      workDate: o.workDate,
      dayOfWeek: format(parseISO(o.workDate), 'EEEE'),
      minutes: o.minutes,
      hours: Math.round(o.minutes / 60 * 10) / 10,
      type: o.type,
      rate: o.rate,
      reason: o.reason,
      status: o.status,
      metadata: o.metadata
    }));
    
    res.json({
      success: true,
      data: {
        overtime: formattedOvertime,
        summary: summary.reduce((acc, s) => {
          acc[s._id] = {
            count: s.count,
            hours: Math.round(s.totalMinutes / 60 * 10) / 10
          };
          return acc;
        }, {})
      },
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        limit: parseInt(limit)
      }
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * Approve Overtime (Admin)
 * PATCH /api/attendance/admin/overtime/:id/approve
 */
const approveOvertime = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { id } = req.params;
    const companyId = req.user.company;
    
    const overtime = await Overtime.findOne({
      _id: id,
      company: companyId
    }).session(session);
    
    if (!overtime) {
      throw new Error('Overtime request not found');
    }
    
    if (!['pending', 'auto_calculated'].includes(overtime.status)) {
      throw new Error('Overtime request already processed');
    }
    
    overtime.status = 'approved';
    overtime.approvedBy = req.user._id;
    overtime.approvedAt = new Date();
    
    await overtime.save({ session });
    
    await session.commitTransaction();
    
    res.json({
      success: true,
      message: 'Overtime approved',
      data: {
        _id: overtime._id,
        hours: Math.round(overtime.minutes / 60 * 10) / 10,
        status: overtime.status
      }
    });
    
  } catch (error) {
    await session.abortTransaction();
    res.status(400).json({
      success: false,
      message: error.message
    });
  } finally {
    session.endSession();
  }
};

/**
 * Reject Overtime (Admin)
 * PATCH /api/attendance/admin/overtime/:id/reject
 */
const rejectOvertime = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const companyId = req.user.company;
    
    const overtime = await Overtime.findOne({
      _id: id,
      company: companyId
    }).session(session);
    
    if (!overtime) {
      throw new Error('Overtime request not found');
    }
    
    if (!['pending', 'auto_calculated'].includes(overtime.status)) {
      throw new Error('Overtime request already processed');
    }
    
    overtime.status = 'rejected';
    overtime.approvedBy = req.user._id;
    overtime.approvedAt = new Date();
    overtime.rejectionReason = reason;
    
    await overtime.save({ session });
    
    await session.commitTransaction();
    
    res.json({
      success: true,
      message: 'Overtime rejected',
      data: {
        _id: overtime._id,
        status: overtime.status,
        rejectionReason: reason
      }
    });
    
  } catch (error) {
    await session.abortTransaction();
    res.status(400).json({
      success: false,
      message: error.message
    });
  } finally {
    session.endSession();
  }
};

module.exports = {
  // Employee endpoints
  clockIn,
  clockOut,
  startBreak,
  endBreak,
  getMyAttendance,
  getMyTimesheet,
  getMyOvertime,
  requestOvertime,
  manualEntry,
  getCurrentShiftStatus,
  
  // Admin endpoints
  getAllAttendance,
  approveManualEntry,
  rejectManualEntry,
  getOvertimeRequests,
  approveOvertime,
  rejectOvertime
};