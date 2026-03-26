// scripts/forceDropIndex.js
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const forceDropIndex = async () => {
  try {
    await mongoose.connect(process.env.DB_CONNECT);
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;
    const collection = db.collection('holidays');
    
    // List all indexes
    const indexes = await collection.indexes();
    console.log('Current indexes:');
    indexes.forEach(idx => {
      console.log(`  - ${idx.name}:`, idx.key);
    });

    // Drop the problematic index if it exists
    try {
      await collection.dropIndex('company_1_date_1');
      console.log('✅ Dropped index: company_1_date_1');
    } catch (err) {
      console.log('⚠️ Index company_1_date_1 not found');
    }

    // Drop any other date-related indexes
    try {
      await collection.dropIndex('date_1');
      console.log('✅ Dropped index: date_1');
    } catch (err) {
      console.log('⚠️ Index date_1 not found');
    }

    // Create the correct index
    await collection.createIndex(
      { company: 1, workDate: 1 }, 
      { unique: true, name: 'company_1_workDate_1' }
    );
    console.log('✅ Created correct index: company_1_workDate_1');

    // Verify final indexes
    const finalIndexes = await collection.indexes();
    console.log('\nFinal indexes:');
    finalIndexes.forEach(idx => {
      console.log(`  - ${idx.name}:`, idx.key);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

forceDropIndex();