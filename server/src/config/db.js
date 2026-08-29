const mongoose = require('mongoose');
const config = require('./env');

let isConnected = false;
let isInMemoryFallback = false;

// Global in-memory document store
const memoryStore = {
  users: new Map(),
  workflows: new Map(),
  executions: new Map(),
  executionlogs: new Map(),
  integrations: new Map(),
  notifications: new Map(),
  agentmemories: new Map(),
};

/**
 * Connect to MongoDB or enable In-Memory Fallback
 */
async function connectDB() {
  if (config.mongoUri) {
    try {
      console.log(`[Database] Attempting to connect to MongoDB: ${config.mongoUri.replace(/:([^:@]{4})[^:@]*@/, ':****@')}`);
      await mongoose.connect(config.mongoUri, {
        serverSelectionTimeoutMS: 3000,
      });
      isConnected = true;
      isInMemoryFallback = false;
      console.log('[Database] MongoDB connected successfully');
      return;
    } catch (err) {
      console.warn(`[Database] MongoDB connection failed: ${err.message}. Falling back to In-Memory Store.`);
    }
  } else {
    console.log('[Database] No MONGODB_URI provided. Initializing High-Performance In-Memory Data Store.');
  }

  isConnected = true;
  isInMemoryFallback = true;
  console.log('[Database] In-Memory Data Store active (Zero configuration required).');
}

function isUsingInMemory() {
  return isInMemoryFallback;
}

function getMemoryCollection(name) {
  const key = name.toLowerCase();
  if (!memoryStore[key]) {
    memoryStore[key] = new Map();
  }
  return memoryStore[key];
}

module.exports = {
  connectDB,
  isUsingInMemory,
  getMemoryCollection,
  memoryStore,
};
