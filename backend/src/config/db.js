const mongoose = require('mongoose');
const dns = require('dns');
const config = require('./index');

// Use reliable DNS resolvers for Atlas SRV lookups on Windows
try {
  dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);
} catch (e) {
  // ignore if restricted
}

let memoryServer = null;

const connectInMemoryDB = async () => {
  const { MongoMemoryServer } = require('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create();
  const memUri = memoryServer.getUri();
  const conn = await mongoose.connect(memUri);
  console.log(`[DB] Embedded MongoDB connected: ${conn.connection.host}`);

  const stopMemoryServer = async () => {
    if (memoryServer) {
      await mongoose.disconnect().catch(() => {});
      await memoryServer.stop().catch(() => {});
      memoryServer = null;
    }
  };
  process.once('SIGINT', async () => {
    await stopMemoryServer();
    process.exit(0);
  });
  process.once('SIGTERM', async () => {
    await stopMemoryServer();
    process.exit(0);
  });

  return conn;
};

const connectDB = async () => {
  const uri = config.mongodbUri;

  if (!uri) {
    if (config.nodeEnv === 'production') {
      throw new Error('MONGODB_URI is required in production');
    }
    console.warn('[DB] MONGODB_URI not set — starting embedded MongoDB for development');
    return connectInMemoryDB();
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`[DB] MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    if (config.nodeEnv === 'production') {
      console.error(`[DB] MongoDB connection error: ${error.message}`);
      throw error;
    }
    console.warn(`[DB] MongoDB unavailable (${error.message}) — falling back to embedded MongoDB`);
    return connectInMemoryDB();
  }
};

module.exports = connectDB;
