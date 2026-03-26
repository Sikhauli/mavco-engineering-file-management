// utils/cronJobs.js
const cron = require('node-cron');
const holidayService = require('../services/holidayService');

// Run at 2 AM on the 1st of every month
cron.schedule('0 2 1 * *', async () => {
  console.log('Running scheduled holiday sync...');
  
  const currentYear = new Date().getFullYear();
  const nextYear = currentYear + 1;
  
  try {
    await holidayService.syncHolidaysForYears([currentYear, nextYear]);
    console.log('Scheduled holiday sync completed');
  } catch (error) {
    console.error('Scheduled holiday sync failed:', error);
  }
});