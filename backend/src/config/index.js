const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const normalizeUrl = (url, defaultProtocol = 'http://') => {
  if (!url) return url;
  const trimmed = url.trim().replace(/\/+$/, '');
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `${defaultProtocol}${trimmed}`;
};

const parseCorsOrigins = (raw) => {
  const value = raw || 'http://localhost:5173';
  return value
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
};

const corsOrigins = parseCorsOrigins(process.env.CORS_ORIGIN);

const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 5000,
  mongodbUri: process.env.MONGODB_URI,
  corsOrigin: corsOrigins[0] || 'http://localhost:5173',
  corsOrigins,
  jwtSecret: process.env.JWT_SECRET || 'devsecret123',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  aiServiceUrl: normalizeUrl(process.env.AI_SERVICE_URL) || 'http://localhost:8000',
};

const requiredInProduction = ['MONGODB_URI', 'JWT_SECRET'];

if (config.nodeEnv === 'production') {
  const missing = requiredInProduction.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}

module.exports = config;
