const mongoose = require('mongoose');
const Attendance = require('../models/Attendance');
const Overtime = require('../models/Overtime');
const Holiday = require('../models/Holiday');
const { differenceInMinutes, isWeekend, parseISO } = require('date-fns');

const REGULAR_HOURS_PER_DAY = 480; // 8 hours in minutes
const LATE_THRESHOLD_HOUR = 9; // 9:00 AM
const EARLY_DEPARTURE_HOUR = 17; // 5:00 PM

class AttendanceService {
  constructor(companyId, employeeId) {
    this.companyId = companyId;
    this.employeeId = employeeId;
  }

  async getHolidays(workDate) {
    return Holiday.find({
      company: this.companyId,
      workDate,
      isActive: true
    });
  }

  isHoliday(holidays) {
    return holidays && holidays.length > 0;
  }

  async getThresholds() {
    // Could be fetched from company settings
    return {
      lateThreshold: new Date().setHours(LATE_THRESHOLD_HOUR, 0, 0, 0),
      earlyDepartureThreshold: new Date().setHours(EARLY_DEPARTURE_HOUR, 0, 0, 0)
    };
  }

  async calculateOvertime(checkInTime, checkOutTime, workDate, shiftId) {
    const totalMinutes = differenceInMinutes(checkOutTime, checkInTime);
    const regularMinutes = Math.min(totalMinutes, REGULAR_HOURS_PER_DAY);
    const overtimeMinutes = Math.max(0, totalMinutes - REGULAR_HOURS_PER_DAY);
    
    const isWeekendDay = isWeekend(parseISO(workDate));
    const holidays = await this.getHolidays(workDate);
    const isHolidayDay = this.isHoliday(holidays);
    
    const type = isHolidayDay ? 'holiday' : isWeekendDay ? 'weekend' : 'weekday';
    const rate = type === 'weekday' ? 1.5 : 2;
    
    return {
      regularMinutes,
      overtimeMinutes,
      totalMinutes,
      type,
      rate,
      isWeekend: isWeekendDay,
      isHoliday: isHolidayDay
    };
  }

  async createOvertimeRecord(data) {
    if (data.overtimeMinutes <= 0) return null;
    
    const overtime = new Overtime({
      employee: this.employeeId,
      company: this.companyId,
      workDate: data.workDate,
      shiftId: data.shiftId,
      minutes: data.overtimeMinutes,
      type: data.type,
      rate: data.rate,
      status: 'auto_calculated',
      metadata: {
        isAutoCalculated: true,
        isWeekend: data.isWeekend,
        isHoliday: data.isHoliday
      }
    });
    
    await overtime.save();
    return overtime;
  }

  determineShiftStatus(checkInTime, checkOutTime, thresholds, holidays) {
    if (this.isHoliday(holidays)) return 'holiday';
    if (isWeekend(checkInTime)) return 'weekend';
    
    if (checkInTime > thresholds.lateThreshold) return 'late';
    if (checkOutTime && checkOutTime < thresholds.earlyDepartureThreshold) return 'early';
    
    return 'present';
  }
}

module.exports = AttendanceService;