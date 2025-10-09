#!/usr/bin/env node
import dotenv from 'dotenv';
dotenv.config();

import { connectDB } from '../src/lib/db.js';
import { Project } from '../src/models/Project.js';

async function main() {
  await connectDB();

  // Update ITP project status to In Progress
  const itpProject = await Project.findOneAndUpdate(
    { name: 'ITP' },
    { status: 'In Progress' },
    { new: true }
  );
  
  if (itpProject) {
    console.log(`✅ Updated ITP project status to: ${itpProject.status}`);
  } else {
    console.log('❌ ITP project not found');
  }

  // Update MAD project status to Planning (already correct, but let's confirm)
  const madProject = await Project.findOneAndUpdate(
    { name: 'MAD' },
    { status: 'Planning' },
    { new: true }
  );
  
  if (madProject) {
    console.log(`✅ Updated MAD project status to: ${madProject.status}`);
  } else {
    console.log('❌ MAD project not found');
  }

  console.log('\n--- Project Statuses Updated ---');
  console.log('ITP: In Progress');
  console.log('MAD: Planning');

  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Update project status failed:', err?.message || err);
  process.exit(1);
});
