// services/holidayService.js
const axios = require('axios');
const Holiday = require('../models/Holiday');

const NAGER_API_URL = 'https://date.nager.at/api/v3';

class HolidayService {
  
  async fetchHolidaysFromAPI(year, country = 'ZA') {
    try {      
      const response = await axios.get(`${NAGER_API_URL}/PublicHolidays/${year}/${country}`, {
        timeout: 5000
      });
      
      if (response.data && response.data.length > 0) {
        return response.data;
      }
      return [];
    } catch (error) {
      return this.getHardcodedSAHolidays(year);
    }
  }

  getHardcodedSAHolidays(year) {
    // Fixed dates that don't change
    const holidays = [
      { name: "New Year's Day", month: 1, day: 1 },
      { name: "Human Rights Day", month: 3, day: 21 },
      { name: "Freedom Day", month: 4, day: 27 },
      { name: "Workers' Day", month: 5, day: 1 },
      { name: "Youth Day", month: 6, day: 16 },
      { name: "National Women's Day", month: 8, day: 9 },
      { name: "Heritage Day", month: 9, day: 24 },
      { name: "Day of Reconciliation", month: 12, day: 16 },
      { name: "Christmas Day", month: 12, day: 25 },
      { name: "Day of Goodwill", month: 12, day: 26 }
    ];
    
    const result = [];
    
    // Add fixed holidays
    holidays.forEach(h => {
      const dateStr = `${year}-${h.month.toString().padStart(2, '0')}-${h.day.toString().padStart(2, '0')}`;
      result.push({
        date: dateStr,
        name: h.name
      });
    });
    
    // Add Easter-related holidays (calculated)
    const easter = this.calculateEasterDates(year);
    result.push({ date: easter.goodFriday, name: "Good Friday" });
    result.push({ date: easter.easterMonday, name: "Family Day" });
    
    return result;
  }

  calculateEasterDates(year) {
    // Anonymous Gregorian algorithm for Easter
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
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;
    
    const formatDate = (date) => {
      return date.toISOString().split('T')[0];
    };
    
    const easterDate = new Date(year, month - 1, day);
    const goodFriday = new Date(easterDate);
    goodFriday.setDate(easterDate.getDate() - 2);
    const easterMonday = new Date(easterDate);
    easterMonday.setDate(easterDate.getDate() + 1);
    
    return {
      goodFriday: formatDate(goodFriday),
      easterMonday: formatDate(easterMonday)
    };
  }

  async saveHolidaysToDB(holidays, year, companyId = null) {
    if (!holidays || holidays.length === 0) {
      return 0;
    }
    
    let savedCount = 0;
    
    for (const holiday of holidays) {
      try {
        const workDate = holiday.date;
        
        // Check if this holiday already exists
        const exists = await Holiday.findOne({
          workDate: workDate,
          company: companyId
        });
        
        if (!exists) {
          // Create new holiday
          const newHoliday = new Holiday({
            workDate: workDate,
            name: holiday.name,
            country: 'ZA',
            year: year,
            isActive: true,
            type: 'public',
            company: companyId,
            description: 'South African public holiday',
            source: 'Nager.Date',
            metadata: {
              englishName: holiday.name
            }
          });
          
          await newHoliday.save();
          savedCount++;
        } else {
          savedCount++; // Count as success since it exists
        }
      } catch (error) {
        console.log(`   ❌ Failed: ${holiday.date} - ${error.message}`);
      }
    }    
    return savedCount;
  }

  async syncHolidaysForYears(years, country = 'ZA', companyId = null) {
    const results = {};
    
    for (const year of years) {
      const holidays = await this.fetchHolidaysFromAPI(year, country);
      const saved = await this.saveHolidaysToDB(holidays, year, companyId);
      results[year] = { found: holidays.length, saved };
    }
    
    return results;
  }

  async isHoliday(date, companyId = null) {
    const dateStr = typeof date === 'string' ? date : date.toISOString().split('T')[0];
    
    const holiday = await Holiday.findOne({
      workDate: dateStr,
      isActive: true,
      $or: [
        { company: companyId },
        { company: null }
      ]
    });
    
    return !!holiday;
  }
}

module.exports = new HolidayService();