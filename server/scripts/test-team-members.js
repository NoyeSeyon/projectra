#!/usr/bin/env node
import dotenv from 'dotenv';
dotenv.config();

import { connectDB } from '../src/lib/db.js';
import { User } from '../src/models/User.js';
import { getContributorTeamMembers } from '../src/services/contributorService.js';

async function main() {
  console.log('🔍 Testing team members API...');
  await connectDB();
  console.log('✅ Database connected');

  // Find the kajan user
  const user = await User.findOne({ email: 'kajan@gmail.com' });
  if (!user) {
    console.error('❌ User kajan@gmail.com not found');
    process.exit(1);
  }

  console.log(`✅ Found user: ${user.firstName} ${user.lastName} (${user.email})`);
  console.log(`User ID: ${user._id}`);

  try {
    // Test the team members service
    const teamMembers = await getContributorTeamMembers(user._id);
    
    console.log('\n--- Team Members Data ---');
    console.log(`Found ${teamMembers.length} team members`);
    
    if (teamMembers.length > 0) {
      console.log('\n--- Team Members List ---');
      teamMembers.forEach((member, index) => {
        console.log(`${index + 1}. ${member.name} (${member.email})`);
        console.log(`   Role: ${member.role}`);
        console.log(`   Job: ${member.jobRole}`);
        console.log(`   Project: ${member.project}`);
        console.log(`   Tasks Completed: ${member.tasksCompleted}`);
        console.log(`   Tasks In Progress: ${member.tasksInProgress}`);
        console.log(`   Status: ${member.status}`);
        console.log('');
      });
    } else {
      console.log('No team members found. This might be because:');
      console.log('1. Kajan is not assigned to any projects');
      console.log('2. No other team members are assigned to the same projects');
      console.log('3. There are no ContributorProject entries in the database');
    }
    
  } catch (error) {
    console.error('❌ Team members test failed:', error.message);
    console.error(error.stack);
  }

  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Test failed:', err?.message || err);
  process.exit(1);
});
