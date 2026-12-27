const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Load User model
const User = require('../models/User');

const seedAdmin = async () => {
  let connection;
  try {
    // Connect to MongoDB
    connection = await mongoose.connect(process.env.MONGODB_URI);

    console.log('\n');
    console.log('═══════════════════════════════════════════════════════════');
    console.log('✅ MONGODB DATABASE CONNECTED SUCCESSFULLY');
    console.log('═══════════════════════════════════════════════════════════');
    console.log(`📍 Database Host: ${connection.connection.host}`);
    console.log(`📊 Database Name: ${connection.connection.name}`);
    console.log('═══════════════════════════════════════════════════════════\n');

    console.log('═══════════════════════════════════════════════════════════');
    console.log('🌱 SEEDING ADMIN USER');
    console.log('═══════════════════════════════════════════════════════════\n');

    // Admin credentials from .env
    const adminData = {
      username: process.env.ADMIN_USERNAME || 'admin',
      email: process.env.ADMIN_EMAIL || 'admin@gmail.com',
      password: process.env.ADMIN_PASSWORD || 'admin',
      role: 'admin',
      isAdmin: true,
    };

    // Delete old admin users first
    console.log('🗑️  Removing old admin user...');
    await User.deleteOne({ role: 'admin' });

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: adminData.email });

    if (existingAdmin) {
      console.log('⚠️  Admin user already exists!');
      console.log(`📧 Email: ${existingAdmin.email}`);
      console.log(`👤 Username: ${existingAdmin.username}`);
      console.log(`🔐 Role: ${existingAdmin.role}`);
      console.log(`💻 isAdmin: ${existingAdmin.isAdmin}`);
      console.log('\n═══════════════════════════════════════════════════════════\n');
      process.exit(0);
    }

    // Create new admin user
    const admin = new User(adminData);
    await admin.save();

    console.log('✅ ADMIN USER CREATED SUCCESSFULLY!\n');
    console.log('═══════════════════════════════════════════════════════════');
    console.log('👤 ADMIN CREDENTIALS:');
    console.log('═══════════════════════════════════════════════════════════');
    console.log(`📧 Email: ${adminData.email}`);
    console.log(`👤 Username: ${adminData.username}`);
    console.log(`🔐 Password: ${adminData.password}`);
    console.log(`🔑 Role: ${adminData.role}`);
    console.log(`💻 isAdmin: ${adminData.isAdmin}`);
    console.log('═══════════════════════════════════════════════════════════\n');
    console.log('⚠️  IMPORTANT: Change this password after first login!\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    if (connection) {
      await mongoose.disconnect();
    }
  }
};

seedAdmin();
