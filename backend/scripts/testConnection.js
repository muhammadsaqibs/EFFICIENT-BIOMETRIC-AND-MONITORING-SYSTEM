const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

console.log('\n🔧 Testing MongoDB Connection...\n');

(async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    
    console.log('═══════════════════════════════════════════════════════════');
    console.log('✅ MONGODB DATABASE CONNECTED SUCCESSFULLY!');
    console.log('═══════════════════════════════════════════════════════════');
    console.log(`📍 Host: ${conn.connection.host}`);
    console.log(`📊 Database: ${conn.connection.name}`);
    console.log(`🗄️  Collections: ${Object.keys(conn.connection.collections).join(', ') || 'None yet'}`);
    console.log('═══════════════════════════════════════════════════════════\n');
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ CONNECTION FAILED!');
    console.error('Error:', error.message);
    process.exit(1);
  }
})();
