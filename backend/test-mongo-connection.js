// Quick MongoDB Connection Test
const mongoose = require('mongoose');
require('dotenv').config();

console.log('\n🔍 Testing MongoDB Connection...\n');
console.log('Connection String:', process.env.MONGODB_URI.replace(/:[^:]*@/, ':****@'));

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB Connection SUCCESSFUL!');
    console.log('📍 Database Host:', mongoose.connection.host);
    console.log('📊 Database Name:', mongoose.connection.name);
    process.exit(0);
  })
  .catch(error => {
    console.log('❌ MongoDB Connection FAILED!');
    console.log('Error Type:', error.name);
    console.log('Error Message:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Check MongoDB Atlas IP Whitelist (Network Access)');
    console.log('2. Verify cluster is not paused');
    console.log('3. Confirm credentials (username/password)');
    console.log('4. Check internet connection');
    process.exit(1);
  });

// Timeout after 10 seconds
setTimeout(() => {
  console.log('❌ Connection Timeout - MongoDB cluster may be down or unreachable');
  process.exit(1);
}, 10000);
