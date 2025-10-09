#!/usr/bin/env node
import dotenv from 'dotenv';
dotenv.config();

import { connectDB } from '../src/lib/db.js';
import { Project } from '../src/models/Project.js';
import { User } from '../src/models/User.js';
import ContributorProject from '../src/models/ContributorProject.js';

async function main() {
  console.log('🔍 Starting database check...');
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

  // Check all projects
  const allProjects = await Project.find({});
  console.log(`\n--- All Projects (${allProjects.length}) ---`);
  allProjects.forEach(project => {
    console.log(`- ${project.name}: ${project.status}`);
  });

  // Check ContributorProject relationships
  const contributorProjects = await ContributorProject.find({ contributor: user._id });
  console.log(`\n--- ContributorProject Relationships (${contributorProjects.length}) ---`);
  for (const cp of contributorProjects) {
    const project = await Project.findById(cp.project);
    console.log(`- ${project?.name || 'Unknown'}: ${cp.role} (Status: ${cp.status})`);
  }

  // Check projects where user is in teamMembers
  const teamMemberProjects = await Project.find({ 'teamMembers.userId': user._id });
  console.log(`\n--- Team Member Projects (${teamMemberProjects.length}) ---`);
  teamMemberProjects.forEach(project => {
    const member = project.teamMembers.find(m => m.userId.toString() === user._id.toString());
    console.log(`- ${project.name}: ${project.status} (Role: ${member?.role || 'Unknown'})`);
  });

  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Check projects failed:', err?.message || err);
  process.exit(1);
});
