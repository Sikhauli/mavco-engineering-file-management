// scripts/initHolidays.js
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const holidayService = require('../src/services/holidayService');

dotenv.config();

const initHolidays = async () => {
  try {
    await mongoose.connect(process.env.DB_CONNECT);
    console.log('✅ Connected to MongoDB');

    // First, clear existing holidays (optional - comment out if you want to keep existing)
    await Holiday.deleteMany({});

    // Sync multiple years with Nager.Date + fallback
    const years = [2026, 2027, 2028, 2029, 2030];
        
    const results = await holidayService.syncHolidaysForYears(years);
        
    for (const year of years) {
      const count = await Holiday.countDocuments({ year, isActive: true });
      const sample = await Holiday.findOne({ year });
      console.log(`   ${year}: ${count} holidays (Source: ${sample?.source || 'Unknown'})`);
    }
    
    console.log('\n✅ Holiday initialization complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error initializing holidays:', error);
    process.exit(1);
  }
};

initHolidays();