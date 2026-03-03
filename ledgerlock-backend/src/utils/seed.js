require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const logger = require('./logger');

const seedUsers = [
  {
    name: 'Admin User',
    email: 'admin@ledgerlock.com',
    password: 'admin123',
    role: 'admin',
    badgeNumber: 'ADM001',
    department: 'Administration',
    walletAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb'
  },
  {
    name: 'Officer John Doe',
    email: 'officer@ledgerlock.com',
    password: 'officer123',
    role: 'officer',
    badgeNumber: 'OFF001',
    department: 'Criminal Investigation',
    walletAddress: '0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199'
  },
  {
    name: 'Investigator Jane Smith',
    email: 'investigator@ledgerlock.com',
    password: 'investigator123',
    role: 'investigator',
    badgeNumber: 'INV001',
    department: 'Forensics',
    walletAddress: '0xdD2FD4581271e230360230F9337D5c0430Bf44C0'
  }
];

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);

    console.log('✅ Connected to MongoDB');

    // Clear existing users
    await User.deleteMany({});
    console.log('🗑️  Cleared existing users');

    // Create seed users
    const users = await User.create(seedUsers);
    console.log(`✅ Created ${users.length} seed users`);

    console.log('\n📋 Seed Users:');
    users.forEach(user => {
      console.log(`   - ${user.name} (${user.email}) - Role: ${user.role}`);
    });

    console.log('\n🎉 Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error.message);
    logger.error(`Seed error: ${error.message}`);
    process.exit(1);
  }
};

seedDatabase();
