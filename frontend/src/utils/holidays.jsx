// utils/holidays.js
export const getSouthAfricanHolidays = (year) => {
    // Fixed date holidays
    const fixedHolidays = [
      { month: 0, day: 1, name: "New Year's Day" }, // Jan 1
      { month: 2, day: 21, name: "Human Rights Day" }, // Mar 21
      { month: 3, day: 27, name: "Freedom Day" }, // Apr 27
      { month: 4, day: 1, name: "Workers' Day" }, // May 1
      { month: 5, day: 16, name: "Youth Day" }, // Jun 16
      { month: 7, day: 9, name: "National Women's Day" }, // Aug 9
      { month: 8, day: 24, name: "Heritage Day" }, // Sep 24
      { month: 11, day: 16, name: "Day of Reconciliation" }, // Dec 16
      { month: 11, day: 25, name: "Christmas Day" }, // Dec 25
      { month: 11, day: 26, name: "Day of Goodwill" } // Dec 26
    ];
  
    // Calculate Easter-based holidays (variable dates)
    const easter = calculateEaster(year);
    const goodFriday = new Date(easter);
    goodFriday.setDate(easter.getDate() - 2);
    
    const familyDay = new Date(easter);
    familyDay.setDate(easter.getDate() + 1);
  
    return [
      ...fixedHolidays.map(({ month, day, name }) => ({
        date: new Date(year, month, day),
        name
      })),
      { date: goodFriday, name: "Good Friday" },
      { date: familyDay, name: "Family Day" }
    ];
  };

// Helper function to calculate Easter (Western Christian calculation)
export const calculateEaster = (year) => {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31) - 1;
    const day = ((h + l - 7 * m + 114) % 31) + 1;
    
    return new Date(year, month, day);
  };