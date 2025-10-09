#!/usr/bin/env node
import dotenv from 'dotenv';
dotenv.config();

import { connectDB } from '../src/lib/db.js';
import { User } from '../src/models/User.js';

async function main() {
  console.log('🔍 Simple database test...');
  
  try {
    await connectDB();
    console.log('✅ Database connected');
    
    const userCount = await User.countDocuments();
    console.log(`✅ Found ${userCount} users in database`);
    
    const kajan = await User.findOne({ email: 'kajan@gmail.com' });
    if (kajan) {
      console.log(`✅ Found Kajan: ${kajan.firstName} ${kajan.lastName}`);
    } else {
      console.log('❌ Kajan user not found');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
  
  process.exit(0);
}

main();
