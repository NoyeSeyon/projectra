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
  console.log('🔍 Creating team members...');
  await connectDB();
  console.log('✅ Database connected');

  // Create multiple team members
  const teamMembers = [
    {
      email: 'kajan@gmail.com',
      password: 'Kajan123!',
      firstName: 'Kajan',
      lastName: 'Contributor',
      jobRole: 'Developer'
    },
    {
      email: 'john.smith@company.com',
      password: 'John123!',
      firstName: 'John',
      lastName: 'Smith',
      jobRole: 'Senior Developer'
    },
    {
      email: 'sarah.johnson@company.com',
      password: 'Sarah123!',
      firstName: 'Sarah',
      lastName: 'Johnson',
      jobRole: 'Frontend Developer'
    },
    {
      email: 'mike.chen@company.com',
      password: 'Mike123!',
      firstName: 'Mike',
      lastName: 'Chen',
      jobRole: 'Backend Developer'
    },
    {
      email: 'emily.davis@company.com',
      password: 'Emily123!',
      firstName: 'Emily',
      lastName: 'Davis',
      jobRole: 'UI/UX Designer'
    }
  ];

  const createdUsers = [];
  
  // Create or update users
  for (const memberData of teamMembers) {
    let user = await User.findOne({ email: memberData.email });

    if (!user) {
      const passwordHash = await hashPassword(memberData.password);
      user = await User.create({ 
        firstName: memberData.firstName, 
        lastName: memberData.lastName, 
        email: memberData.email, 
        passwordHash, 
        role: 'Contributor', 
        status: 'active',
        jobRole: memberData.jobRole
      });
      console.log(`✅ Created user: ${memberData.firstName} ${memberData.lastName}`);
    } else {
      console.log(`ℹ️ User already exists: ${memberData.firstName} ${memberData.lastName}`);
    }
    createdUsers.push(user);
  }

  // Find existing projects (ITP and MAD)
  const projects = await Project.find({ name: { $in: ['ITP', 'MAD'] } });
  console.log(`✅ Found ${projects.length} projects to assign users to`);

  // Assign users to projects
  for (const project of projects) {
    console.log(`\n--- Assigning users to ${project.name} ---`);
    
    for (let i = 0; i < createdUsers.length; i++) {
      const user = createdUsers[i];
      const role = i === 0 ? 'Team Leader' : 'Team Member'; // First user is Team Leader
      
      let contributorProject = await ContributorProject.findOne({
        contributor: user._id,
        project: project._id
      });

      if (!contributorProject) {
        contributorProject = await ContributorProject.create({
          contributor: user._id,
          project: project._id,
          team: project._id,
          role: role,
          assignedBy: user._id,
          status: 'active'
        });
        console.log(`✅ Assigned ${user.firstName} ${user.lastName} as ${role} to ${project.name}`);
      } else {
        console.log(`ℹ️ ${user.firstName} ${user.lastName} already assigned to ${project.name}`);
      }
    }
  }

  // Create some sample tasks for different users
  const sampleTasks = [
    {
      title: 'Setup Development Environment',
      description: 'Configure development environment for the project',
      projectId: projects.find(p => p.name === 'ITP')?._id,
      assigneeId: createdUsers[0]._id, // Kajan
      assignedBy: createdUsers[0]._id,
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      status: 'In Progress',
      priority: 'High'
    },
    {
      title: 'Design User Interface',
      description: 'Create wireframes and mockups for the application',
      projectId: projects.find(p => p.name === 'ITP')?._id,
      assigneeId: createdUsers[4]._id, // Emily
      assignedBy: createdUsers[0]._id,
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      status: 'Not Started',
      priority: 'Medium'
    },
    {
      title: 'Implement Authentication',
      description: 'Build user authentication and authorization system',
      projectId: projects.find(p => p.name === 'MAD')?._id,
      assigneeId: createdUsers[1]._id, // John
      assignedBy: createdUsers[0]._id,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      status: 'Not Started',
      priority: 'High'
    },
    {
      title: 'Create API Endpoints',
      description: 'Develop REST API endpoints for the application',
      projectId: projects.find(p => p.name === 'MAD')?._id,
      assigneeId: createdUsers[3]._id, // Mike
      assignedBy: createdUsers[0]._id,
      dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      status: 'In Progress',
      priority: 'Medium'
    },
    {
      title: 'Frontend Components',
      description: 'Build reusable React components',
      projectId: projects.find(p => p.name === 'ITP')?._id,
      assigneeId: createdUsers[2]._id, // Sarah
      assignedBy: createdUsers[0]._id,
      dueDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
      status: 'Completed',
      priority: 'Medium'
    }
  ];

  console.log('\n--- Creating sample tasks ---');
  for (const taskData of sampleTasks) {
    if (taskData.projectId) {
      let task = await Task.findOne({ 
        title: taskData.title,
        projectId: taskData.projectId 
      });
      
      if (!task) {
        task = await Task.create(taskData);
        console.log(`✅ Created task: ${task.title} (Assigned to: ${createdUsers.find(u => u._id.toString() === taskData.assigneeId.toString())?.firstName})`);
      } else {
        console.log(`ℹ️ Task already exists: ${task.title}`);
      }
    }
  }

  console.log('\n--- Team Members Created ---');
  console.log('Login credentials:');
  for (const user of createdUsers) {
    const memberData = teamMembers.find(m => m.email === user.email);
    console.log(`- ${user.firstName} ${user.lastName}: ${memberData?.email} / ${memberData?.password}`);
  }

  console.log('\n--- Next Steps ---');
  console.log('1. Login as kajan@gmail.com');
  console.log('2. Go to Team Members page');
  console.log('3. You should see other team members from ITP and MAD projects');

  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Create team members failed:', err?.message || err);
  process.exit(1);
});
