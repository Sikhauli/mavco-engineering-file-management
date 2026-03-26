// scripts/clearAllHolidays.js
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Holiday = require('../models/Holiday');

dotenv.config();

const clearAllHolidays = async () => {
  try {
    await mongoose.connect(process.env.DB_CONNECT);
    console.log('✅ Connected to MongoDB');

    // Delete all holidays
    const result = await Holiday.deleteMany({});
    console.log(`🗑️  Deleted ${result.deletedCount} holidays`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

clearAllHolidays();