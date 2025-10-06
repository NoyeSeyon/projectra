import { User } from '../models/User.js';
import { TeamMember } from '../models/TeamMember.js';
import { Project } from '../models/Project.js';
import { hashPassword } from '../utils/auth.js';
import { audit } from '../utils/audit.js';
import { parse } from 'csv-parse/sync';

export async function list(req, res) {
  const { role, status, q, projectId, teamId, managerId } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (status) filter.status = status;
  if (q) filter.$or = [
    { firstName: new RegExp(q, 'i') },
    { lastName: new RegExp(q, 'i') },
    { email: new RegExp(q, 'i') },
  ];
  // filter by project involvement
  if (projectId) {
    const proj = await Project.findById(projectId).lean();
    if (proj) {
      const ids = new Set();
      (proj.members || []).forEach((id) => ids.add(String(id)));
      (proj.managers || []).forEach((id) => ids.add(String(id)));
      (proj.teamLeaders || []).forEach((id) => ids.add(String(id)));
      if (proj.projectManager) ids.add(String(proj.projectManager));
      if (Array.isArray(proj.teamMembers)) {
        for (const tm of proj.teamMembers) {
          if (tm?.userId) ids.add(String(tm.userId));
        }
      }
      const idArray = Array.from(ids).map((s) => s);
      if (idArray.length > 0) {
        filter._id = { $in: idArray };
      } else {
        // If project has no recorded members, return none (explicitly impossible set)
        filter._id = { $in: [] };
      }
    }
  }
  // filter by team membership
  if (teamId) {
    const memberships = await TeamMember.find({ teamId }).lean();
    filter._id = { $in: memberships.map(m => m.userId) };
  }
  // filter by manager's projects (Project Manager view)
  if (managerId) {
    const managedProjects = await Project.find({
      $or: [
        { projectManager: managerId },
        { managers: managerId }
      ]
    }).lean();
    const userIds = new Set();
    for (const p of managedProjects) {
      (p.members || []).forEach((id) => userIds.add(String(id)));
      (p.managers || []).forEach((id) => userIds.add(String(id)));
      (p.teamLeaders || []).forEach((id) => userIds.add(String(id)));
      if (p.projectManager) userIds.add(String(p.projectManager));
      if (Array.isArray(p.teamMembers)) {
        for (const tm of p.teamMembers) {
          if (tm?.userId) userIds.add(String(tm.userId));
        }
      }
    }
    const idArray = Array.from(userIds);
    filter._id = idArray.length ? { $in: idArray } : { $in: [] };
  }
  const users = await User.find(filter).lean();

  // Attach availability and assignments summary
  const projects = await Project.find({ status: { $nin: ['Completed', 'Cancelled'] } }, { _id: 1, name: 1, projectManager: 1, managers: 1, members: 1, teamMembers: 1 }).lean();
  const userIdToAssignments = new Map();
  for (const u of users) {
    const uid = String(u._id);
    const assigned = [];
    for (const p of projects) {
      const set = new Set([
        ...(p.members || []).map(String),
        ...(p.managers || []).map(String),
      ]);
      if (p.projectManager) set.add(String(p.projectManager));
      if (Array.isArray(p.teamMembers)) {
        for (const tm of p.teamMembers) {
          if (tm?.userId) set.add(String(tm.userId));
        }
      }
      if (set.has(uid)) assigned.push({ projectId: p._id, projectName: p.name });
    }
    userIdToAssignments.set(uid, assigned);
  }

  const enhanced = users.map(u => {
    const assigned = userIdToAssignments.get(String(u._id)) || [];
    const activeCount = assigned.length;
    return { ...u, availability: activeCount < 2 ? 'Free' : 'At Limit', assignedProjects: assigned };
  });

  res.json({ users: enhanced });
}

export async function updateProfile(req, res) {
  const { firstName, lastName, jobRole, bio, avatarUrl, preferences } = req.body;
  const user = await User.findByIdAndUpdate(req.user.id, { firstName, lastName, jobRole, bio, avatarUrl, preferences }, { new: true });
  await audit(req, 'user.update_profile', 'User', user._id.toString());
  res.json({ user });
}

export async function setStatus(req, res) {
  const { id } = req.params;
  const { status } = req.body;
  const user = await User.findByIdAndUpdate(id, { status }, { new: true });
  await audit(req, 'user.set_status', 'User', id, { status });
  res.json({ user });
}

export async function setRole(req, res) {
  const { id } = req.params;
  const { role } = req.body;
  const user = await User.findByIdAndUpdate(id, { role }, { new: true });
  await audit(req, 'user.set_role', 'User', id, { role });
  res.json({ user });
}

export async function create(req, res) {
  const { firstName, lastName, email, role, status, password } = req.body;
  const exists = await User.findOne({ email });
  if (exists) return res.status(409).json({ message: 'Email exists' });
  const passwordHash = await hashPassword(password || Math.random().toString(36).slice(2, 10));
  const user = await User.create({ firstName, lastName, email, role, status, passwordHash });
  await audit(req, 'user.create', 'User', user._id.toString());
  res.status(201).json({ user });
}

export async function bulkImport(req, res) {
  // Accept CSV via raw text body { csv: "firstName,lastName,email,role" }
  const { csv } = req.body;
  if (!csv) return res.status(400).json({ message: 'csv field is required' });
  let records;
  try {
    records = parse(csv, { columns: true, skip_empty_lines: true, trim: true });
  } catch (e) {
    return res.status(400).json({ message: 'Invalid CSV' });
  }
  const results = { created: 0, skipped: 0, errors: [] };
  for (const r of records) {
    try {
      if (!r.email) { results.skipped++; continue; }
      const exists = await User.findOne({ email: r.email });
      if (exists) { results.skipped++; continue; }
      const passwordHash = await hashPassword(Math.random().toString(36).slice(2, 10));
      await User.create({
        firstName: r.firstName || 'First',
        lastName: r.lastName || 'Last',
        email: r.email,
        role: r.role || 'Contributor',
        status: r.status || 'active',
        passwordHash,
      });
      results.created++;
    } catch (e) {
      results.errors.push({ email: r.email, error: e.message });
    }
  }
  await audit(req, 'user.bulk_import', 'User');
  res.json(results);
}
