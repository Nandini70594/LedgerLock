require('dotenv').config();
const logger = require('../utils/logger');

const jwtConfig = {
  accessSecret: process.env.JWT_ACCESS_SECRET,
  refreshSecret: process.env.JWT_REFRESH_SECRET,
  accessExpiry: process.env.JWT_ACCESS_EXPIRY || '15m',
  refreshExpiry: process.env.JWT_REFRESH_EXPIRY || '7d',
};

// Validate JWT secrets are loaded
if (!jwtConfig.accessSecret || !jwtConfig.refreshSecret) {
  logger.error('JWT secrets not configured in .env file');
  console.error('❌ Error: JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be set in .env');
  process.exit(1);
}

logger.info('JWT configuration loaded successfully');

module.exports = jwtConfig;
