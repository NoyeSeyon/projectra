#!/usr/bin/env node
import dotenv from 'dotenv';
dotenv.config();

import { connectDB } from '../src/lib/db.js';
import { User } from '../src/models/User.js';
import { Project } from '../src/models/Project.js';
import { Task } from '../src/models/Task.js';
import ContributorProject from '../src/models/ContributorProject.js';
import { hashPassword, signToken, signRefreshToken } from '../src/utils/auth.js';

async function main() {
  const email = 'seyonoyes@gmail.com';
  const password = 'Noyes1@#';
  const firstName = 'Seyon';
  const lastName = 'Oyes';
  const jobRole = 'SE';

  await connectDB();

  // Create or update contributor user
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
    console.log('✅ Created Contributor user.');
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

  // Create sample projects
  const sampleProjects = [
    {
      name: 'E-commerce Platform',
      description: 'Building a modern e-commerce platform with React and Node.js',
      status: 'In Progress',
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-06-30'),
      projectManager: user._id,
      teamMembers: [{
        userId: user._id,
        role: 'Team Leader',
        assignedDate: new Date(),
        maxHoursPerWeek: 40
      }]
    },
    {
      name: 'Mobile App Development',
      description: 'Developing a cross-platform mobile application',
      status: 'In Progress',
      startDate: new Date('2024-02-01'),
      endDate: new Date('2024-08-31'),
      projectManager: user._id,
      teamMembers: [{
        userId: user._id,
        role: 'Team Member',
        assignedDate: new Date(),
        maxHoursPerWeek: 40
      }]
    },
    {
      name: 'Data Analytics Dashboard',
      description: 'Creating analytics dashboard for business intelligence',
      status: 'Planning',
      startDate: new Date('2024-03-01'),
      endDate: new Date('2024-09-30'),
      projectManager: user._id,
      teamMembers: [{
        userId: user._id,
        role: 'Team Member',
        assignedDate: new Date(),
        maxHoursPerWeek: 40
      }]
    }
  ];

  const createdProjects = [];
  for (const projectData of sampleProjects) {
    let project = await Project.findOne({ name: projectData.name });
    
    if (!project) {
      project = await Project.create(projectData);
      console.log(`✅ Created project: ${project.name}`);
    } else {
      console.log(`ℹ️ Project already exists: ${project.name}`);
    }
    createdProjects.push(project);
  }

  // Create ContributorProject relationships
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
          role: teamMember.role,
          assignedBy: user._id,
          status: 'active'
        });
        console.log(`✅ Created ContributorProject relationship for: ${project.name}`);
      } else {
        console.log(`ℹ️ ContributorProject relationship already exists for: ${project.name}`);
      }
    }
  }

  // Create sample tasks
  const sampleTasks = [
    {
      title: 'Implement user authentication',
      description: 'Create login and registration system',
      projectId: createdProjects[0]._id,
      assignee: user._id,
      assignedBy: user._id,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      status: 'In Progress',
      priority: 'High'
    },
    {
      title: 'Design mobile UI components',
      description: 'Create reusable UI components for mobile app',
      projectId: createdProjects[1]._id,
      assignee: user._id,
      assignedBy: user._id,
      dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
      status: 'To Do',
      priority: 'Medium'
    },
    {
      title: 'Create analytics reports',
      description: 'Build reporting functionality for dashboard',
      projectId: createdProjects[2]._id,
      assignee: user._id,
      assignedBy: user._id,
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
      status: 'To Do',
      priority: 'Low'
    },
    {
      title: 'Setup database schema',
      description: 'Design and implement database structure',
      projectId: createdProjects[0]._id,
      assignee: user._id,
      assignedBy: user._id,
      dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago (overdue)
      status: 'In Progress',
      priority: 'High'
    },
    {
      title: 'Write API documentation',
      description: 'Document all API endpoints',
      projectId: createdProjects[1]._id,
      assignee: user._id,
      assignedBy: user._id,
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
      status: 'Done',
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

  // Re-fetch latest user
  user = await User.findById(user._id);

  const accessToken = signToken(user);
  const refreshToken = signRefreshToken(user);

  console.log('\n--- Contributor User ---');
  console.log(JSON.stringify({
    id: user._id.toString(),
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
    jobRole: user.jobRole,
    status: user.status
  }, null, 2));

  console.log('\n--- Tokens ---');
  console.log(JSON.stringify({ accessToken, refreshToken }, null, 2));

  console.log('\n--- Login Credentials ---');
  console.log('Email: seyonoyes@gmail.com');
  console.log('Password: Noyes1@#');

  console.log('\n--- Sample Data Created ---');
  console.log(`✅ ${createdProjects.length} projects`);
  console.log(`✅ ${sampleTasks.length} tasks`);
  console.log(`✅ ${createdProjects.length} contributor-project relationships`);

  console.log('\n--- Next Steps ---');
  console.log('1. Start the server: npm run dev');
  console.log('2. Login with the credentials above');
  console.log('3. You should see real data in the contributor dashboard');

  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Create contributor failed:', err?.message || err);
  process.exit(1);
});
