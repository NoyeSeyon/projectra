#!/usr/bin/env node
import dotenv from 'dotenv';
dotenv.config();

import { connectDB } from '../src/lib/db.js';
import { User } from '../src/models/User.js';
import { Project } from '../src/models/Project.js';
import { Task } from '../src/models/Task.js';
import ContributorProject from '../src/models/ContributorProject.js';

async function main() {
  await connectDB();

  // Find the seyon user
  const user = await User.findOne({ email: 'seyonoyes@gmail.com' });
  if (!user) {
    console.error('❌ User seyonoyes@gmail.com not found. Please run create-contributor.js first.');
    process.exit(1);
  }

  console.log(`✅ Found user: ${user.firstName} ${user.lastName} (${user.email})`);

  // Create ITP and MAD projects
  const projectsToCreate = [
    {
      name: 'ITP',
      description: 'ITP Project - Information Technology Project',
      status: 'In Progress',
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-12-31'),
      projectManager: user._id,
      teamMembers: [{
        userId: user._id,
        role: 'Contributor',
        assignedDate: new Date(),
        maxHoursPerWeek: 40
      }]
    },
    {
      name: 'MAD',
      description: 'MAD Project - Mobile Application Development',
      status: 'Planning',
      startDate: new Date('2024-02-01'),
      endDate: new Date('2024-11-30'),
      projectManager: user._id,
      teamMembers: [{
        userId: user._id,
        role: 'Contributor',
        assignedDate: new Date(),
        maxHoursPerWeek: 40
      }]
    }
  ];

  const createdProjects = [];
  for (const projectData of projectsToCreate) {
    let project = await Project.findOne({ name: projectData.name });
    
    if (!project) {
      project = await Project.create(projectData);
      console.log(`✅ Created project: ${project.name}`);
    } else {
      console.log(`ℹ️ Project already exists: ${project.name}`);
    }
    createdProjects.push(project);
  }

  // Create ContributorProject relationships for ITP and MAD
  for (const project of createdProjects) {
    const teamMember = project.teamMembers.find(tm => tm.userId.toString() === user._id.toString());
    if (teamMember) {
      let contributorProject = await ContributorProject.findOne({
        contributor: user._id,
        project: project._id
      });

      if (!contributorProject) {
        contributorProject = await ContributorProject.create({
          contributor: user._id,
          project: project._id,
          team: project._id, // Using project as team for simplicity
          role: 'Team Member', // Map Project role to ContributorProject role
          assignedBy: user._id,
          status: 'active'
        });
        console.log(`✅ Created ContributorProject relationship for: ${project.name}`);
      } else {
        console.log(`ℹ️ ContributorProject relationship already exists for: ${project.name}`);
      }
    }
  }

  // Create sample tasks for ITP and MAD projects
  const sampleTasks = [
    {
      title: 'ITP Task 1',
      description: 'First task for ITP project',
      projectId: createdProjects.find(p => p.name === 'ITP')._id,
      assigneeId: user._id,
      assignedBy: user._id,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      status: 'Not Started',
      priority: 'High'
    },
    {
      title: 'MAD Task 1',
      description: 'First task for MAD project',
      projectId: createdProjects.find(p => p.name === 'MAD')._id,
      assigneeId: user._id,
      assignedBy: user._id,
      dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
      status: 'Not Started',
      priority: 'Medium'
    }
  ];

  for (const taskData of sampleTasks) {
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

  console.log('\n--- ITP and MAD Projects Created ---');
  console.log(`✅ ${createdProjects.length} projects created/updated`);
  console.log(`✅ ${sampleTasks.length} tasks created/updated`);
  console.log(`✅ ${createdProjects.length} contributor-project relationships created/updated`);

  console.log('\n--- Projects for seyon ---');
  for (const project of createdProjects) {
    console.log(`- ${project.name}: ${project.status} (Role: Team Member)`);
  }

  console.log('\n--- Next Steps ---');
  console.log('1. Restart the server if it\'s running');
  console.log('2. Login as seyonoyes@gmail.com');
  console.log('3. You should now see both ITP and MAD projects in the dashboard');

  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Create ITP/MAD projects failed:', err?.message || err);
  process.exit(1);
});
