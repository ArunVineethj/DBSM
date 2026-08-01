/**
 * Seed script to create initial admin account
 * Run once: node server/utils/seedAdmin.js
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const Admin = require('../models/Admin');

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/dbsm-hostel');
    console.log('✅ MongoDB Connected');

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ username: 'warden' });
    
    if (existingAdmin) {
      console.log('⚠️  Admin already exists. Username: warden');
      process.exit(0);
    }

    // Create default admin
    const admin = await Admin.create({
      username: 'warden',
      password: 'dbsm@2024',
      role: 'warden'
    });

    console.log('✅ Default admin created successfully!');
    console.log('   Username: warden');
    console.log('   Password: dbsm@2024');
    console.log('   ⚠️  Please change the password after first login!');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding admin:', error.message);
    process.exit(1);
  }
};

seedAdmin();
