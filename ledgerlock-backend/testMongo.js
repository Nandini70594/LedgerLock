require('dotenv').config();
const mongoose = require('mongoose');

console.log('🔍 Testing MongoDB Connection...');
console.log('URI (first 50 chars):', process.env.MONGODB_URI.substring(0, 50) + '...');

mongoose.connect(process.env.MONGODB_URI, {
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 5000,
})
  .then(() => {
    console.log('✅ SUCCESS - MongoDB Connected!');
    console.log('Connected to:', mongoose.connection.host);
    process.exit(0);
  })
  .catch((err) => {
    console.error('❌ FAILED - Error Details:');
    console.error('Error Message:', err.message);
    console.error('Error Code:', err.code);
    process.exit(1);
  });
