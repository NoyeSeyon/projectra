import { Project } from '../models/Project.js';
import { Task } from '../models/Task.js';
import { Team } from '../models/Team.js';
import { TeamMember } from '../models/TeamMember.js';
import { audit } from '../utils/audit.js';

export async function createProject(req, res) {
  const data = req.body;
  // If a Project Manager is creating the project, set them as the PM and add to managers
  if (req.user?.role === 'ProjectManager') {
    data.projectManager = data.projectManager || req.user.id;
    const mgrs = Array.isArray(data.managers) ? data.managers.map(String) : [];
    if (!mgrs.includes(String(req.user.id))) {
      data.managers = [...mgrs, req.user.id];
    }
  }
  const project = await Project.create(data);
  await audit(req, 'project.create', 'Project', project._id.toString());
  res.status(201).json({ project });
}

export async function listProjects(req, res) {
  const { q, companyId } = req.query;
  const filter = {};
  if (companyId) filter.companyId = companyId;
  if (q) filter.name = new RegExp(q, 'i');
  const projects = await Project.find(filter).lean();
  // compute progress for each
  const withProgress = await Promise.all(projects.map(async p => ({ ...p, progress: await projectProgress(p._id) })));
  res.json({ projects: withProgress });
}

export async function getProject(req, res) {
  const { id } = req.params;
  const project = await Project.findById(id).lean();
  if (!project) return res.status(404).json({ message: 'Not found' });
  res.json({ project });
}

export async function updateProject(req, res) {
  const { id } = req.params;
  const update = req.body;
  const project = await Project.findByIdAndUpdate(id, update, { new: true }).lean();
  if (!project) return res.status(404).json({ message: 'Not found' });
  res.json({ project });
}

export async function deleteProject(req, res) {
  const { id } = req.params;
  
  try {
    // Find the project first
    const project = await Project.findById(id);
    if (!project) return res.status(404).json({ message: 'Not found' });

    // Delete associated tasks
    await Task.deleteMany({ projectId: id });

    // Find and delete associated teams
    const associatedTeams = await Team.find({ projectId: id });
    
    for (const team of associatedTeams) {
      // Delete team members first
      await TeamMember.deleteMany({ teamId: team._id });
      // Delete the team
      await Team.findByIdAndDelete(team._id);
    }

    // Delete the project
    await Project.findByIdAndDelete(id);
    
    await audit(req, 'project.delete', 'Project', id);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting project:', error);
    res.status(500).json({ message: 'Failed to delete project' });
  }
}

export async function reporting(req, res) {
  // Placeholder
  res.json({ ok: true });
}

async function projectProgress(projectId) {
  const total = await Task.countDocuments({ projectId });
  const completed = await Task.countDocuments({ projectId, status: 'Completed' });
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
}
