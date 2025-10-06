import mongoose from 'mongoose';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

// Try to load environment variables with a few useful fallbacks
function loadEnvWithFallbacks() {
  dotenv.config(); // default .env (current working directory)
  if (process.env.MONGODB_URI) return 'default';

  const cwd = process.cwd();
  const candidates = [
    path.join(cwd, 'server', '.env'), // common misplacement when running from ./server
    path.join(cwd, '..', '.env'),     // parent directory
  ];

  for (const p of candidates) {
    if (fs.existsSync(p)) {
      dotenv.config({ path: p });
      if (process.env.MONGODB_URI) return p;
    }
  }
  return null;
}

const loadedEnvFrom = loadEnvWithFallbacks();

export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.warn('⚠️ MONGODB_URI is not defined. Starting server without a database connection. Checked:', loadedEnvFrom || 'none');
    return; // Allow the API to start in a degraded mode (useful for frontend dev)
  }

  try {
    mongoose.set('strictQuery', true);

    // Helpful connection state logs
    mongoose.connection.on('connected', () => console.log('✅ MongoDB connected'));
    mongoose.connection.on('error', (err) => console.error('❌ MongoDB error:', err.message));
    mongoose.connection.on('disconnected', () => console.warn('⚠️ MongoDB disconnected'));

    await mongoose.connect(uri, {
      // MongoDB Atlas connection options
      dbName: process.env.MONGODB_DB_NAME || undefined,
      // Connection timeout
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
      // Retry options
      retryWrites: true,
      w: 'majority',
      // SSL options for Atlas
      tls: true,
      tlsAllowInvalidCertificates: false,
      tlsAllowInvalidHostnames: false
    });

    console.log('✅ MongoDB Atlas connected successfully');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    console.warn('⚠️ Continuing to run without an active database connection for development purposes.');
    console.log('💡 To fix Atlas connection:');
    console.log('   1. Check your IP is whitelisted: https://www.mongodb.com/docs/atlas/security-whitelist/');
    console.log('   2. Verify your connection string in MONGODB_URI');
    console.log('   3. Check your database user permissions');
    // Do not exit; keep the server running to avoid proxy ECONNREFUSED during frontend dev
  }
}
