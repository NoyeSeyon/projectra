#!/usr/bin/env node
import dotenv from 'dotenv';
dotenv.config();

import { connectDB } from '../src/lib/db.js';
import { User } from '../src/models/User.js';
import { getContributorDashboard } from '../src/services/contributorService.js';

async function main() {
  console.log('🔍 Testing contributor dashboard...');
  await connectDB();
  console.log('✅ Database connected');

  // Find the seyon user
  const user = await User.findOne({ email: 'seyonoyes@gmail.com' });
  if (!user) {
    console.error('❌ User seyonoyes@gmail.com not found');
    process.exit(1);
  }

  console.log(`✅ Found user: ${user.firstName} ${user.lastName} (${user.email})`);
  console.log(`User ID: ${user._id}`);

  try {
    // Test the dashboard service
    const dashboardData = await getContributorDashboard(user._id);
    
    console.log('\n--- Dashboard Data ---');
    console.log('Stats:', JSON.stringify(dashboardData.stats, null, 2));
    console.log('Recent Projects:', JSON.stringify(dashboardData.recentProjects, null, 2));
    console.log('Recent Tasks:', JSON.stringify(dashboardData.recentTasks, null, 2));
    
    console.log('\n--- Summary ---');
    console.log(`Total Projects: ${dashboardData.stats.totalProjects}`);
    console.log(`Total Tasks: ${dashboardData.stats.totalTasks}`);
    console.log(`Recent Projects Count: ${dashboardData.recentProjects.length}`);
    console.log(`Recent Tasks Count: ${dashboardData.recentTasks.length}`);
    
    if (dashboardData.recentProjects.length > 0) {
      console.log('\n--- Project Names ---');
      dashboardData.recentProjects.forEach(project => {
        console.log(`- ${project.name}: ${project.status} (Role: ${project.userRole})`);
      });
    }
    
  } catch (error) {
    console.error('❌ Dashboard test failed:', error.message);
    console.error(error.stack);
  }

  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Test failed:', err?.message || err);
  process.exit(1);
});
