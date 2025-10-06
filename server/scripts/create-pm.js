#!/usr/bin/env node
import dotenv from 'dotenv';
dotenv.config();

import { connectDB } from '../src/lib/db.js';
import { User } from '../src/models/User.js';
import { hashPassword, signToken, signRefreshToken } from '../src/utils/auth.js';

async function main() {
  const email = 'pm@gmail.com';
  const password = 'Noyes1@#';
  const firstName = 'PM';
  const lastName = 'Manager';

  await connectDB();

  let user = await User.findOne({ email });

  if (!user) {
    const passwordHash = await hashPassword(password);
    user = await User.create({ 
      firstName, 
      lastName, 
      email, 
      passwordHash, 
      role: 'ProjectManager', 
      status: 'active',
      jobRole: 'ProjectManager'
    });
    console.log('✅ Created ProjectManager user.');
  } else {
    const updates = {};
    if (user.role !== 'ProjectManager') updates.role = 'ProjectManager';
    if (user.jobRole !== 'ProjectManager') updates.jobRole = 'ProjectManager';
    updates.passwordHash = await hashPassword(password);
    updates.firstName = firstName;
    updates.lastName = lastName;

    user.set(updates);
    await user.save();
    console.log('✅ Updated existing user to ProjectManager.');
  }

  // Re-fetch latest
  user = await User.findById(user._id);

  const accessToken = signToken(user);
  const refreshToken = signRefreshToken(user);

  console.log('--- ProjectManager User ---');
  console.log(JSON.stringify({
    id: user._id.toString(),
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
    jobRole: user.jobRole,
    status: user.status
  }, null, 2));

  console.log('--- Tokens ---');
  console.log(JSON.stringify({ accessToken, refreshToken }, null, 2));

  console.log('\nLogin credentials:');
  console.log('Email: pm@gmail.com');
  console.log('Password: Noyes1@#');

  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Create PM failed:', err?.message || err);
  process.exit(1);
});
