const mongoose = require("mongoose");
require("dotenv").config();
const MONGODB_URI = process.env.MONGODB_URI;

// Connection options optimized for serverless environments
// Serverless functions should use minimal connections per instance
const connectionOptions = {
  maxPoolSize: process.env.VERCEL ? 1 : 5, // 1 connection per serverless instance, 5 for traditional hosting
  minPoolSize: process.env.VERCEL ? 1 : 1,
  maxIdleTimeMS: 10000, // Close idle connections after 10 seconds
  serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
  socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
  heartbeatFrequencyMS: 10000,
  retryWrites: true,
  retryReads: true
};

// For serverless environments, we need to handle connections differently
let isConnected = false;
let connectionPromise = null;

async function connectToDatabase() {
  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  // If a connection is already being established, wait for it
  if (connectionPromise) {
    await connectionPromise;
    return mongoose.connection;
  }

  connectionPromise = (async () => {
    try {
      // If there's an existing connection in a bad state, disconnect first
      if (mongoose.connection.readyState === 2 || mongoose.connection.readyState === 3) {
        await mongoose.disconnect();
      }

      const connection = await mongoose.connect(MONGODB_URI, connectionOptions);
      isConnected = true;

      const dbName = mongoose.connection.name;
      const poolSize = mongoose.connection.getClient().options.maxPoolSize;
      console.log(`✅ Connected to MongoDB [Database: ${dbName}, Pool Size: ${poolSize}]`);

      // Handle connection events (only set once)
      if (!mongoose.connection.listeners('disconnected').length) {
        mongoose.connection.on('disconnected', () => {
          console.log('🔌 MongoDB disconnected');
          isConnected = false;
        });
        mongoose.connection.on('error', (err) => {
          console.error('❌ MongoDB connection error:', err);
          isConnected = false;
        });
      }

      return connection;
    } catch (err) {
      console.error("❌ MongoDB Connection Error:", err.message);
      isConnected = false;
      throw err;
    } finally {
      connectionPromise = null;
    }
  })();

  await connectionPromise;
  return mongoose.connection;

}

// Graceful cleanup for serverless
// Close connections when the process is about to exit
process.on('SIGINT', async () => {
  if (isConnected) {
    await mongoose.connection.close();
    console.log('🔌 MongoDB connection closed through app termination');
    process.exit(0);
  }
});

// For serverless, monitor and log connection usage
if (process.env.VERCEL) {
  setInterval(() => {
    if (isConnected && mongoose.connection.db) {
      const stats = mongoose.connection.getClient().serverConfig;
      console.log(`📊 Connection status: ${mongoose.connection.readyState}, Active: ${isConnected}`);
    }
  }, 60000); // Log every 60 seconds
}

// For development, try to connect immediately
// For production/serverless, connect on demand
if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
  connectToDatabase().catch((err) => {
    console.error("Failed to connect to MongoDB:", err);
    // Don't exit in case we're in a test environment
  });
}

module.exports = { mongoose, connectToDatabase };