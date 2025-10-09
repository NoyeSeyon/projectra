#!/usr/bin/env node
import dotenv from 'dotenv';
dotenv.config();

import { connectDB } from '../src/lib/db.js';
import { User } from '../src/models/User.js';
import { Project } from '../src/models/Project.js';
import { Task } from '../src/models/Task.js';
import ContributorProject from '../src/models/ContributorProject.js';
import { hashPassword } from '../src/utils/auth.js';

async function main() {
  console.log('🔍 Starting Kajan user creation...');
  await connectDB();
  console.log('✅ Database connected');

  const email = 'kajan@gmail.com';
  const password = 'Kajan123!';
  const firstName = 'Kajan';
  const lastName = 'Contributor';
  const jobRole = 'Developer';

  // Create or update kajan user
  let user = await User.findOne({ email });

  if (!user) {
    const passwordHash = await hashPassword(password);
    user = await User.create({ 
      firstName, 
      lastName, 
      email, 
      passwordHash, 
      role: 'Contributor', 
      status: 'active',
      jobRole: jobRole
    });
    console.log('✅ Created Kajan user.');
  } else {
    const updates = {};
    if (user.role !== 'Contributor') updates.role = 'Contributor';
    if (user.jobRole !== jobRole) updates.jobRole = jobRole;
    updates.passwordHash = await hashPassword(password);
    updates.firstName = firstName;
    updates.lastName = lastName;

    user.set(updates);
    await user.save();
    console.log('✅ Updated existing user to Contributor.');
  }

  // Find existing projects (ITP and MAD)
  const projects = await Project.find({ name: { $in: ['ITP', 'MAD'] } });
  console.log(`✅ Found ${projects.length} projects to assign to Kajan`);

  // Create ContributorProject relationships for Kajan
  for (const project of projects) {
    let contributorProject = await ContributorProject.findOne({
      contributor: user._id,
      project: project._id
    });

    if (!contributorProject) {
      contributorProject = await ContributorProject.create({
        contributor: user._id,
        project: project._id,
        team: project._id, // Using project as team for simplicity
        role: 'Team Member',
        assignedBy: user._id,
        status: 'active'
      });
      console.log(`✅ Created ContributorProject relationship for: ${project.name}`);
    } else {
      console.log(`ℹ️ ContributorProject relationship already exists for: ${project.name}`);
    }
  }

  // Create some sample tasks for Kajan
  const sampleTasks = [
    {
      title: 'Kajan ITP Task 1',
      description: 'First task for Kajan in ITP project',
      projectId: projects.find(p => p.name === 'ITP')?._id,
      assigneeId: user._id,
      assignedBy: user._id,
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
      status: 'Not Started',
      priority: 'Medium'
    },
    {
      title: 'Kajan MAD Task 1',
      description: 'First task for Kajan in MAD project',
      projectId: projects.find(p => p.name === 'MAD')?._id,
      assigneeId: user._id,
      assignedBy: user._id,
      dueDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000), // 8 days from now
      status: 'In Progress',
      priority: 'High'
    }
  ];

  for (const taskData of sampleTasks) {
    if (taskData.projectId) {
      let task = await Task.findOne({ 
        title: taskData.title,
        projectId: taskData.projectId 
      });
      
      if (!task) {
        task = await Task.create(taskData);
        console.log(`✅ Created task: ${task.title}`);
      } else {
        console.log(`ℹ️ Task already exists: ${task.title}`);
      }
    }
  }

  console.log('\n--- Kajan User Created ---');
  console.log('Email: kajan@gmail.com');
  console.log('Password: Kajan123!');
  console.log('Role: Contributor');
  console.log('Job Role: Developer');

  console.log('\n--- Projects Assigned ---');
  for (const project of projects) {
    console.log(`- ${project.name}: Team Member`);
  }

  console.log('\n--- Next Steps ---');
  console.log('1. Login as kajan@gmail.com');
  console.log('2. Check the team page to see other team members');

  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Create Kajan user failed:', err?.message || err);
  process.exit(1);
});
