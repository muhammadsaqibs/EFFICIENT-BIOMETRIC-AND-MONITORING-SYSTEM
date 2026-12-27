const mongoose = require('mongoose');
const connectAlternativeDB = require('./alternative-db');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);

    console.log('\n');
    console.log('═══════════════════════════════════════════════════════════');
    console.log('✅ MONGODB DATABASE CONNECTED SUCCESSFULLY (SRV)');
    console.log('═══════════════════════════════════════════════════════════');
    console.log(`📍 Database Host: ${conn.connection.host}`);
    console.log(`📊 Database Name: ${conn.connection.name}`);
    console.log('═══════════════════════════════════════════════════════════\n');
    return conn;
  } catch (error) {
    console.error('\n');
    console.error('═══════════════════════════════════════════════════════════');
    console.error('❌ SRV MONGODB CONNECTION ERROR');
    console.error('═══════════════════════════════════════════════════════════');
    console.error(`Error: ${error.message}`);
    console.error('🔄 Trying alternative standard connection...');
    console.error('═══════════════════════════════════════════════════════════\n');

    // Fallback to alternative
    const altConn = await connectAlternativeDB();
    if (altConn) {
      console.log('✅ FALLBACK CONNECTION SUCCESSFUL!');
      return altConn;
    }

    console.error('⚠️  NO DATABASE CONNECTION - Some features may not work');
    console.error('═══════════════════════════════════════════════════════════\n');
    return null;
  }
};

module.exports = connectDB;
