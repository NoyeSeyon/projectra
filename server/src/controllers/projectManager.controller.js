import mongoose from 'mongoose';
import { Project } from '../models/Project.js';
import { Task } from '../models/Task.js';
import { User } from '../models/User.js';
import ContributorProject from '../models/ContributorProject.js';

export const ProjectManagerController = {
  // Get project overview with team and tasks
  async getProjectOverview(req, res) {
    try {
      const { projectId } = req.params;
      const userId = req.user.id;

      const project = await Project.findById(projectId)
        .populate('projectManager', 'firstName lastName email role')
        .populate('teamMembers.userId', 'firstName lastName email role')
        .populate('teamLeaders', 'firstName lastName email');

      if (!project) {
        return res.status(404).json({ success: false, message: 'Project not found' });
      }

      // Verify user is project manager (either explicit projectManager or legacy managers contains user)
      const isPM = (project.projectManager && project.projectManager._id?.toString() === userId) ||
                   (Array.isArray(project.managers) && project.managers.map(id => id.toString()).includes(userId));
      if (!isPM) {
        return res.status(403).json({ success: false, message: 'Access denied. Project Manager only.' });
      }

      // Get task statistics
      const taskStats = await Task.aggregate([
        { $match: { projectId: new mongoose.Types.ObjectId(projectId) } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalWeightage: { $sum: { $ifNull: ['$taskWeightage', 0] } }
          }
        }
      ]);

      // Get main tasks with subtask counts
      const mainTasks = await Task.find({ projectId, taskType: 'Main Task' })
        .populate('assigneeId', 'firstName lastName email')
        .populate('subTasks')
        .sort({ priority: -1, dueDate: 1 })
        .lean();

      const projObj = project.toObject();
      // Provide projectName alias for UI convenience
      projObj.projectName = projObj.name;
      projObj.mainTasks = mainTasks;

      return res.json({ success: true, project: projObj, taskStats });
    } catch (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  // Add team member to project
  async addTeamMember(req, res) {
    try {
      const { projectId } = req.params;
      const { userId, role, hourlyRate, maxHoursPerWeek, memberWeight, transferFromProjectId, allowTransfer } = req.body;

      console.log('Adding team member:', { projectId, userId, role, hourlyRate, maxHoursPerWeek, memberWeight });

      const project = await Project.findById(projectId);
      if (!project) {
        return res.status(404).json({ success: false, message: 'Project not found' });
      }

      // Check if user already in project
      const exists = (project.teamMembers || []).find(m => m.userId?.toString() === userId);
      if (exists) {
        return res.status(400).json({ success: false, message: 'User already in project' });
      }

      // Enforce max 2 concurrent projects per user (across all projects)
      const activeProjects = await Project.find({
        $or: [
          { projectManager: userId },
          { managers: userId },
          { members: userId },
          { 'teamMembers.userId': userId }
        ],
        status: { $nin: ['Completed', 'Cancelled'] }
      }).lean();

      if (activeProjects.length >= 2) {
        if (allowTransfer && transferFromProjectId) {
          // Remove user from the specified previous project first
          const prev = await Project.findById(transferFromProjectId);
          if (!prev) {
            return res.status(400).json({ success: false, message: 'Previous project not found for transfer' });
          }
          prev.teamMembers = (prev.teamMembers || []).filter(m => String(m.userId) !== String(userId));
          prev.teamLeaders = (prev.teamLeaders || []).filter(id => String(id) !== String(userId));
          await prev.save();
        } else {
          return res.status(409).json({ success: false, code: 'MAX_PROJECTS', message: 'User already in 2 active projects' , activeProjects});
        }
      }

      project.teamMembers = project.teamMembers || [];
      const newMember = { userId, role, hourlyRate, maxHoursPerWeek: maxHoursPerWeek || 40, memberWeight: memberWeight || 5 };
      console.log('Adding new member:', newMember);
      project.teamMembers.push(newMember);
      
      project.teamLeaders = project.teamLeaders || [];
      if (role === 'Team Leader') {
        // Avoid duplicates
        if (!project.teamLeaders.map(id => id.toString()).includes(userId)) {
          project.teamLeaders.push(userId);
          console.log('Added to team leaders:', userId);
        }
      }

      console.log('Saving project with team members:', project.teamMembers.length);
      await project.save();
      await project.populate('teamMembers.userId', 'firstName lastName email');

      // Create ContributorProject entry for contributor portal synchronization
      try {
        const contributorProject = await ContributorProject.findOne({
          contributor: userId,
          project: projectId
        });

        if (!contributorProject) {
          await ContributorProject.create({
            contributor: userId,
            project: projectId,
            team: projectId, // Using project as team for simplicity
            role: role === 'Team Leader' ? 'Team Leader' : 'Team Member',
            assignedBy: req.user.id,
            status: 'active',
            permissions: {
              canCreateSubtasks: role === 'Team Leader',
              canAssignTasks: role === 'Team Leader',
              canViewAllTasks: role === 'Team Leader',
              canManageTeam: role === 'Team Leader',
              canViewAnalytics: role === 'Team Leader'
            }
          });
          console.log('✅ Created ContributorProject entry for contributor portal');
        } else {
          console.log('ℹ️ ContributorProject entry already exists');
        }
      } catch (contributorError) {
        console.error('⚠️ Failed to create ContributorProject entry:', contributorError.message);
        // Don't fail the main operation if contributor sync fails
      }

      const projObj = project.toObject();
      projObj.projectName = projObj.name;

      console.log('Team member added successfully');
      return res.json({ success: true, message: 'Team member added successfully', project: projObj });
    } catch (error) {
      console.error('Error adding team member:', error);
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  // Remove team member from project
  async removeTeamMember(req, res) {
    try {
      const { projectId, memberId } = req.params;
      const project = await Project.findById(projectId);
      if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

      // Find the member to get their userId
      const memberToRemove = project.teamMembers.find(m => m._id?.toString() === memberId || m.userId?.toString() === memberId);
      const userIdToRemove = memberToRemove?.userId;

      project.teamMembers = (project.teamMembers || []).filter(m => m._id?.toString() !== memberId && m.userId?.toString() !== memberId);
      project.teamLeaders = (project.teamLeaders || []).filter(id => id?.toString() !== memberId);

      await project.save();
      await project.populate('teamMembers.userId', 'firstName lastName email');

      // Also remove from ContributorProject
      if (userIdToRemove) {
        try {
          await ContributorProject.findOneAndDelete({
            contributor: userIdToRemove,
            project: projectId
          });
          console.log('✅ Removed ContributorProject entry for contributor portal');
        } catch (contributorError) {
          console.error('⚠️ Failed to remove ContributorProject entry:', contributorError.message);
          // Don't fail the main operation if contributor sync fails
        }
      }

      const projObj = project.toObject();
      projObj.projectName = projObj.name;

      return res.json({ success: true, message: 'Member removed', project: projObj });
    } catch (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  // List a user's current project assignments with simple performance snapshot per project
  async getUserAssignments(req, res) {
    try {
      const { userId } = req.params;
      const projects = await Project.find({
        $or: [
          { projectManager: userId },
          { managers: userId },
          { members: userId },
          { 'teamMembers.userId': userId }
        ]
      }).lean();

      const results = [];
      for (const p of projects) {
        const totalTasks = await Task.countDocuments({ projectId: p._id, assigneeId: userId });
        const completedTasks = await Task.countDocuments({ projectId: p._id, assigneeId: userId, status: 'Completed' });
        const inProgressTasks = await Task.countDocuments({ projectId: p._id, assigneeId: userId, status: 'In Progress' });
        const reviewTasks = await Task.countDocuments({ projectId: p._id, assigneeId: userId, status: 'Review' });
        results.push({
          projectId: p._id,
          projectName: p.name,
          status: p.status,
          totalTasks,
          completedTasks,
          inProgressTasks,
          reviewTasks
        });
      }

      res.json({ assignments: results });
    } catch (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  // Create main task and assign to team leader
  async createMainTask(req, res) {
    try {
      const { projectId } = req.params;
      const { taskName, taskDescription, assigneeId, dueDate, priority, estimatedHours, taskWeightage, requiredSkills, status, startDate } = req.body;

      const project = await Project.findById(projectId);
      if (!project) {
        return res.status(404).json({ success: false, message: 'Project not found' });
      }

      const teamLeaders = (project.teamLeaders || []).map(id => id.toString());
      if (!teamLeaders.includes(assigneeId)) {
        return res.status(400).json({ success: false, message: 'Main tasks can only be assigned to Team Leaders' });
      }

      const mainTask = new Task({
        taskName,
        taskDescription,
        taskType: 'Main Task',
        taskLevel: 1,
        projectId,
        assignedBy: req.user.id,
        assigneeId,
        dueDate,
        priority: priority || 'Medium',
        status: status || 'Not Started',
        estimatedHours,
        taskWeightage: taskWeightage || 5,
        requiredSkills: requiredSkills || [],
        startDate: startDate || undefined
      });

      await mainTask.save();
      await mainTask.populate('assigneeId', 'firstName lastName email');

      project.totalTasks = (project.totalTasks || 0) + 1;
      await project.save();

      return res.status(201).json({ success: true, message: 'Main task created and assigned successfully', task: mainTask });
    } catch (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  // Get project workload analysis
  async getWorkloadAnalysis(req, res) {
    try {
      const { projectId } = req.params;
      const project = await Project.findById(projectId).populate('teamMembers.userId', 'firstName lastName email');
      if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

      const workloadAnalysis = await Promise.all(
        (project.teamMembers || []).map(async (member) => {
          const tasks = await Task.find({ projectId, assigneeId: member.userId._id, status: { $in: ['Not Started', 'In Progress'] } });
          const totalHours = tasks.reduce((sum, t) => sum + (t.estimatedHours || 0), 0);
          const overdueTasks = tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date()).length;
          const util = member.maxHoursPerWeek ? (totalHours / member.maxHoursPerWeek) * 100 : 0;
          return {
            member: member.userId,
            role: member.role,
            maxHoursPerWeek: member.maxHoursPerWeek,
            currentWorkload: totalHours,
            utilizationRate: util,
            activeTasks: tasks.length,
            overdueTasks,
            status: totalHours > member.maxHoursPerWeek ? 'Overloaded' : totalHours > member.maxHoursPerWeek * 0.8 ? 'High' : totalHours > member.maxHoursPerWeek * 0.5 ? 'Moderate' : 'Low'
          };
        })
      );

      return res.json({ success: true, workloadAnalysis });
    } catch (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
  },

  // Update project timeline and deadlines
  async updateProjectTimeline(req, res) {
    try {
      const { projectId } = req.params;
      const { startDate, endDate, milestones } = req.body;

      const project = await Project.findByIdAndUpdate(
        projectId,
        { startDate, endDate, ...(milestones && { milestones }) },
        { new: true }
      );

      if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

      const projObj = project.toObject();
      projObj.projectName = projObj.name;

      return res.json({ success: true, message: 'Project timeline updated successfully', project: projObj });
    } catch (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
  }
};

export default ProjectManagerController;
