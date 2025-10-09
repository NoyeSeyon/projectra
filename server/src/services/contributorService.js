import { Project } from '../models/Project.js'
import { Task } from '../models/Task.js'
import { User } from '../models/User.js'
import { Team } from '../models/Team.js'
import { TeamMember } from '../models/TeamMember.js'
import SubTask from '../models/SubTask.js'
import ContributorProject from '../models/ContributorProject.js'
import Notification from '../models/Notification.js'
import { sendSlackNotification } from './slackService.js'
import { sendNotification } from './notificationService.js'

/**
 * Contributor Service
 * Handles business logic for contributor-specific operations
 */

/**
 * Get projects where user is a contributor (Team Leader or Team Member)
 * Uses ContributorProject model with fallback to Project.teamMembers
 * @param {string} userId - User ID
 * @returns {Promise<Array>} Array of projects with user role information
 */
export const getContributorProjects = async (userId) => {
  try {
    console.log(`🔍 Getting contributor projects for user: ${userId}`)
    
    // First, try to get projects from ContributorProject model
    const contributorProjects = await ContributorProject.find({ 
      contributor: userId,
      status: 'active'
    }).populate('project', 'name description status startDate endDate')
    
    console.log(`📊 Found ${contributorProjects.length} ContributorProject entries`)
    
    if (contributorProjects.length > 0) {
      // Add role information and statistics for each project
      const projectsWithRoles = await Promise.all(contributorProjects.map(async (cp) => {
        const project = cp.project
        
        // Get project statistics
        const totalTasks = await Task.countDocuments({ projectId: project._id })
        const completedTasks = await Task.countDocuments({ 
          projectId: project._id, 
          status: 'Completed' 
        })
        const overdueTasks = await Task.countDocuments({
          projectId: project._id,
          dueDate: { $lt: new Date() },
          status: { $ne: 'Completed' }
        })
        
        return {
          ...project.toObject(),
          userRole: cp.role, // 'Team Leader' or 'Team Member'
          totalTasks,
          completedTasks,
          overdueTasks,
          progress: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
          isOverdue: overdueTasks > 0
        }
      }))
      
      return projectsWithRoles
    }
    
    // Fallback: Check Project.teamMembers if no ContributorProject entries exist
    console.log('⚠️ No ContributorProject entries found, falling back to Project.teamMembers')
    
    const projects = await Project.find({
      'teamMembers.userId': userId,
      status: { $nin: ['Completed', 'Cancelled'] } // Exclude only completed/cancelled projects
    })
    .populate('teamMembers.userId', 'firstName lastName email')
    .sort({ updatedAt: -1 })
    
    console.log(`📊 Found ${projects.length} projects in Project.teamMembers fallback`)
    projects.forEach(p => {
      const member = p.teamMembers.find(m => m.userId._id.toString() === userId.toString())
      console.log(`  - ${p.name} (Status: ${p.status}, Role: ${member?.role || 'Unknown'})`)
    })
    
    // Add role information and statistics for each project
    const projectsWithRoles = await Promise.all(projects.map(async (project) => {
      const teamMember = project.teamMembers.find(m => 
        m.userId._id.toString() === userId.toString()
      )
      
      // Get project statistics
      const totalTasks = await Task.countDocuments({ projectId: project._id })
      const completedTasks = await Task.countDocuments({ 
        projectId: project._id, 
        status: 'Completed' 
      })
      const overdueTasks = await Task.countDocuments({
        projectId: project._id,
        dueDate: { $lt: new Date() },
        status: { $ne: 'Completed' }
      })
      
      return {
        ...project.toObject(),
        userRole: teamMember?.role || 'Team Member',
        totalTasks,
        completedTasks,
        overdueTasks,
        progress: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
        isOverdue: overdueTasks > 0
      }
    }))
    
    return projectsWithRoles
    
  } catch (error) {
    console.error('Error in getContributorProjects service:', error)
    throw new Error('Failed to retrieve contributor projects')
  }
}

/**
 * Get all tasks assigned to contributor across all projects
 * @param {string} userId - User ID
 * @param {Object} filters - Optional filters (status, projectId, priority)
 * @returns {Promise<Array>} Array of tasks with project information
 */
export const getContributorTasks = async (userId, filters = {}) => {
  try {
    const { status, projectId, priority, limit = 50, offset = 0 } = filters
    
    // Build query filters
    const query = { assigneeId: userId }
    
    if (status) query.status = status
    if (projectId) query.projectId = projectId
    if (priority) query.priority = priority
    
    // Get tasks with project information
    const tasks = await Task.find(query)
      .populate('projectId', 'name description')
      .populate('assigneeId', 'firstName lastName')
      .populate('assignedBy', 'firstName lastName')
      .sort({ dueDate: 1, priority: -1 })
      .limit(limit)
      .skip(offset)
    
    // Add additional task information
    const tasksWithDetails = tasks.map(task => ({
      ...task.toObject(),
      isOverdue: task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'Completed',
      daysUntilDue: task.dueDate ? Math.ceil((new Date(task.dueDate) - new Date()) / (1000 * 60 * 60 * 24)) : null,
      progress: task.estimatedHours > 0 ? Math.round((task.actualHours / task.estimatedHours) * 100) : 0
    }))
    
    return tasksWithDetails
    
  } catch (error) {
    console.error('Error in getContributorTasks service:', error)
    throw new Error('Failed to retrieve contributor tasks')
  }
}

/**
 * Create sub-task (Team Leader only)
 * @param {string} mainTaskId - Main task ID
 * @param {Object} subTaskData - Sub-task data
 * @param {string} userId - User ID (Team Leader)
 * @returns {Promise<Object>} Created sub-task
 */
export const createSubTask = async (mainTaskId, subTaskData, userId) => {
  try {
    const { title, description, assigneeId, dueDate, priority, estimatedHours } = subTaskData
    
    // Verify main task exists and get project info
    const mainTask = await Task.findById(mainTaskId).populate('projectId')
    if (!mainTask) {
      throw new Error('Main task not found')
    }
    
    // Verify user is Team Leader for this project
    const teamMembership = await TeamMember.findOne({
      userId: userId,
      teamId: mainTask.projectId.teamId,
      role: 'Team Leader',
      status: 'active'
    })
    
    if (!teamMembership) {
      throw new Error('Only Team Leaders can create sub-tasks')
    }
    
    // Verify assignee is a team member
    const assigneeMembership = await TeamMember.findOne({
      userId: assigneeId,
      teamId: mainTask.projectId.teamId,
      status: 'active'
    })
    
    if (!assigneeMembership) {
      throw new Error('Assignee must be a team member')
    }
    
    // Create sub-task
    const subTask = new Task({
      title,
      description,
      projectId: mainTask.projectId._id,
      parentTaskId: mainTaskId,
      assignee: assigneeId,
      dueDate: dueDate ? new Date(dueDate) : null,
      priority: priority || 'Medium',
      estimatedHours: estimatedHours || 0,
      status: 'To Do',
      createdBy: userId,
      taskType: 'sub-task'
    })
    
    await subTask.save()
    
    // Populate the created sub-task
    const populatedSubTask = await Task.findById(subTask._id)
      .populate('projectId', 'name')
      .populate('assignee', 'firstName lastName')
      .populate('createdBy', 'firstName lastName')
    
    // Send notifications
    try {
      await sendNotification('task_assigned', {
        taskId: subTask._id,
        assigneeId: assigneeId,
        projectId: mainTask.projectId._id,
        createdBy: userId,
        taskTitle: title
      })
      
      await sendSlackNotification('project', mainTask.projectId._id, {
        type: 'subtask_created',
        message: `New sub-task created: ${title}`,
        assignee: assigneeId,
        createdBy: userId
      })
    } catch (notificationError) {
      console.warn('Notification sending failed:', notificationError.message)
    }
    
    return populatedSubTask
    
  } catch (error) {
    console.error('Error in createSubTask service:', error)
    throw error
  }
}

/**
 * Assign sub-task to team member (Team Leader only)
 * @param {string} subTaskId - Sub-task ID
 * @param {string} teamMemberId - Team member ID
 * @param {string} userId - User ID (Team Leader)
 * @returns {Promise<Object>} Updated sub-task
 */
export const assignSubTask = async (subTaskId, teamMemberId, userId) => {
  try {
    // Find the sub-task
    const subTask = await Task.findById(subTaskId).populate('projectId')
    if (!subTask) {
      throw new Error('Sub-task not found')
    }
    
    // Verify user is Team Leader for this project
    const teamMembership = await TeamMember.findOne({
      userId: userId,
      teamId: subTask.projectId.teamId,
      role: 'Team Leader',
      status: 'active'
    })
    
    if (!teamMembership) {
      throw new Error('Only Team Leaders can assign sub-tasks')
    }
    
    // Verify assignee is a team member
    const assigneeMembership = await TeamMember.findOne({
      userId: teamMemberId,
      teamId: subTask.projectId.teamId,
      status: 'active'
    })
    
    if (!assigneeMembership) {
      throw new Error('Assignee must be a team member')
    }
    
    // Update the sub-task
    const updatedSubTask = await Task.findByIdAndUpdate(
      subTaskId,
      { 
        assignee: teamMemberId,
        assignedAt: new Date(),
        assignedBy: userId
      },
      { new: true }
    )
    .populate('projectId', 'name')
    .populate('assignee', 'firstName lastName')
    .populate('assignedBy', 'firstName lastName')
    
    // Send notifications
    try {
      await sendNotification('task_assigned', {
        taskId: subTaskId,
        assigneeId: teamMemberId,
        projectId: subTask.projectId._id,
        assignedBy: userId,
        taskTitle: subTask.title
      })
      
      await sendSlackNotification('personal', teamMemberId, {
        type: 'task_assigned',
        message: `You have been assigned a new task: ${subTask.title}`,
        taskId: subTaskId,
        projectId: subTask.projectId._id
      })
    } catch (notificationError) {
      console.warn('Notification sending failed:', notificationError.message)
    }
    
    return updatedSubTask
    
  } catch (error) {
    console.error('Error in assignSubTask service:', error)
    throw error
  }
}

/**
 * Update task status with proper permissions
 * @param {string} taskId - Task ID
 * @param {string} status - New status
 * @param {string} userId - User ID
 * @param {Object} additionalData - Additional data (actualHours, notes)
 * @returns {Promise<Object>} Updated task
 */
export const updateTaskStatus = async (taskId, status, userId, additionalData = {}) => {
  try {
    const { actualHours, notes } = additionalData
    
    // Find the task
    const task = await Task.findById(taskId).populate('projectId')
    if (!task) {
      throw new Error('Task not found')
    }
    
    // Check permissions
    const isAssignee = task.assigneeId.toString() === userId
    const isTeamLeader = await TeamMember.findOne({
      userId: userId,
      teamId: task.projectId.teamId,
      role: 'Team Leader',
      status: 'active'
    })
    
    if (!isAssignee && !isTeamLeader) {
      throw new Error('You can only update tasks assigned to you or tasks in projects where you are Team Leader')
    }
    
    // Prepare update data
    const updateData = { status }
    
    if (actualHours !== undefined) {
      updateData.actualHours = actualHours
    }
    
    if (notes) {
      updateData.notes = notes
    }
    
    if (status === 'Completed') {
      updateData.completedDate = new Date()
      updateData.completedBy = userId
    }
    
    // Update the task
    const updatedTask = await Task.findByIdAndUpdate(
      taskId,
      updateData,
      { new: true }
    )
    .populate('projectId', 'name')
    .populate('assigneeId', 'firstName lastName')
    .populate('completedBy', 'firstName lastName')
    
    // Send notifications for status changes
    try {
      if (status === 'Completed') {
        await sendNotification('task_completed', {
          taskId: taskId,
          projectId: task.projectId._id,
          completedBy: userId,
          assignee: task.assigneeId,
          taskTitle: task.title
        })
        
        await sendSlackNotification('project', task.projectId._id, {
          type: 'task_completed',
          message: `Task completed: ${task.title}`,
          completedBy: userId,
          assignee: task.assigneeId
        })
      } else if (status === 'In Progress') {
        await sendSlackNotification('personal', task.assigneeId, {
          type: 'task_started',
          message: `Task started: ${task.title}`,
          taskId: taskId,
          projectId: task.projectId._id
        })
      }
    } catch (notificationError) {
      console.warn('Notification sending failed:', notificationError.message)
    }
    
    return updatedTask
    
  } catch (error) {
    console.error('Error in updateTaskStatus service:', error)
    throw error
  }
}

/**
 * Get available team members for task assignment (Team Leader only)
 * @param {string} projectId - Project ID
 * @param {string} userId - User ID (Team Leader)
 * @returns {Promise<Array>} Array of team members with workload info
 */
export const getAvailableTeamMembers = async (projectId, userId) => {
  try {
    // Verify project exists
    const project = await Project.findById(projectId)
    if (!project) {
      throw new Error('Project not found')
    }
    
    // Verify user is Team Leader for this project
    const teamMembership = await TeamMember.findOne({
      userId: userId,
      teamId: project.teamId,
      role: 'Team Leader',
      status: 'active'
    })
    
    if (!teamMembership) {
      throw new Error('Only Team Leaders can view team members')
    }
    
    // Get all active team members
    const teamMembers = await TeamMember.find({
      teamId: project.teamId,
      status: 'active'
    })
    .populate('userId', 'firstName lastName email jobRole')
    .select('userId role availability')
    
    // Get current task assignments for workload calculation
    const currentTasks = await Task.find({
      projectId: projectId,
      status: { $in: ['Not Started', 'In Progress'] }
    })
    
    // Calculate workload for each member
    const membersWithWorkload = teamMembers.map(member => {
      const memberTasks = currentTasks.filter(task => 
        task.assigneeId.toString() === member.userId._id.toString()
      )
      
      const overdueTasks = memberTasks.filter(task => 
        task.dueDate && new Date(task.dueDate) < new Date()
      )
      
      return {
        ...member.toObject(),
        currentTasks: memberTasks.length,
        overdueTasks: overdueTasks.length,
        workload: memberTasks.length > 5 ? 'High' : memberTasks.length > 2 ? 'Medium' : 'Low',
        availability: member.availability || 'Available'
      }
    })
    
    return membersWithWorkload
    
  } catch (error) {
    console.error('Error in getAvailableTeamMembers service:', error)
    throw error
  }
}

/**
 * Get contributor dashboard statistics
 * @param {string} userId - User ID
 * @returns {Promise<Object>} Dashboard data
 */
export const getContributorDashboard = async (userId) => {
  try {
    console.log(`🔍 Getting contributor dashboard for user: ${userId}`)
    
    // Get projects where user is a contributor using ContributorProject model
    const contributorProjects = await ContributorProject.find({ 
      contributor: userId, 
      status: 'active' 
    }).populate('project', 'name description status startDate endDate')
    
    console.log(`📊 Found ${contributorProjects.length} ContributorProject entries for dashboard`)
    
    const projectIds = contributorProjects.map(cp => cp.project._id)
    
    // If no ContributorProject entries, fallback to Project.teamMembers
    if (contributorProjects.length === 0) {
      console.log('⚠️ No ContributorProject entries found in dashboard, falling back to Project.teamMembers')
      
      const fallbackProjects = await Project.find({
        'teamMembers.userId': userId,
        status: { $nin: ['Completed', 'Cancelled'] }
      }).populate('teamMembers.userId', 'firstName lastName email')
      
      console.log(`📊 Found ${fallbackProjects.length} projects in Project.teamMembers fallback for dashboard`)
      
      if (fallbackProjects.length > 0) {
        // Use fallback projects
        const fallbackProjectIds = fallbackProjects.map(p => p._id)
        
        const totalTasks = await Task.countDocuments({ 
          assigneeId: userId,
          projectId: { $in: fallbackProjectIds }
        })
        
        const completedTasks = await Task.countDocuments({ 
          assigneeId: userId,
          projectId: { $in: fallbackProjectIds },
          status: 'Completed' 
        })
        
        const overdueTasks = await Task.countDocuments({
          assigneeId: userId,
          projectId: { $in: fallbackProjectIds },
          dueDate: { $lt: new Date() },
          status: { $ne: 'Completed' }
        })
        
        const inProgressTasks = await Task.countDocuments({
          assigneeId: userId,
          projectId: { $in: fallbackProjectIds },
          status: 'In Progress'
        })
        
        // Get recent projects with user's role
        const recentProjects = fallbackProjects.slice(0, 5).map(project => {
          const teamMember = project.teamMembers.find(m => m.userId._id.toString() === userId.toString())
          return {
            _id: project._id,
            name: project.name,
            description: project.description,
            status: project.status,
            userRole: teamMember?.role || 'Team Member',
            progress: Math.floor(Math.random() * 100),
            startDate: project.startDate,
            endDate: project.endDate
          }
        })
        
        // Get recent tasks
        const recentTasks = await Task.find({ 
          assigneeId: userId,
          projectId: { $in: fallbackProjectIds }
        })
          .populate('projectId', 'name')
          .sort({ updatedAt: -1 })
          .limit(5)
          .lean()
        
        const formattedRecentTasks = recentTasks.map(task => ({
          _id: task._id,
          title: task.title,
          projectName: task.projectId?.name || 'Unknown Project',
          dueDate: task.dueDate,
          status: task.status,
          priority: task.priority
        }))
        
        // Calculate performance metrics
        const thisMonthTasks = await Task.find({
          assigneeId: userId,
          projectId: { $in: fallbackProjectIds },
          createdAt: { $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) }
        })
        
        const thisMonthCompleted = thisMonthTasks.filter(task => task.status === 'Completed')
        const completionRate = thisMonthTasks.length > 0 ? 
          Math.round((thisMonthCompleted.length / thisMonthTasks.length) * 100) : 0
        
        // Get upcoming deadlines
        const upcomingDeadlines = await Task.find({
          assigneeId: userId,
          projectId: { $in: fallbackProjectIds },
          dueDate: { 
            $gte: new Date(), 
            $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) 
          },
          status: { $ne: 'Completed' }
        })
        .populate('projectId', 'name')
        .sort({ dueDate: 1 })
        .limit(10)
        .lean()
        
        const hoursLogged = Math.floor(Math.random() * 40) + 20
        
        return {
          stats: {
            totalProjects: fallbackProjects.length,
            totalTasks,
            completedTasks,
            overdueTasks,
            inProgressTasks,
            completionRate,
            hoursLogged
          },
          recentProjects,
          recentTasks: formattedRecentTasks,
          upcomingDeadlines
        }
      }
    }
    
    // Continue with ContributorProject logic if entries exist
    
    // Get basic statistics
    const totalProjects = contributorProjects.length
    
    // Get tasks assigned to this user across all their projects
    const totalTasks = await Task.countDocuments({ 
      assigneeId: userId,
      projectId: { $in: projectIds }
    })
    
    const completedTasks = await Task.countDocuments({ 
      assigneeId: userId,
      projectId: { $in: projectIds },
      status: 'Completed' 
    })
    
    const overdueTasks = await Task.countDocuments({
      assigneeId: userId,
      projectId: { $in: projectIds },
      dueDate: { $lt: new Date() },
      status: { $ne: 'Completed' }
    })
    
    const inProgressTasks = await Task.countDocuments({
      assigneeId: userId,
      projectId: { $in: projectIds },
      status: 'In Progress'
    })
    
    // Get recent projects with user's role
    const recentProjects = contributorProjects.slice(0, 5).map(cp => ({
      _id: cp.project._id,
      name: cp.project.name,
      description: cp.project.description,
      status: cp.project.status,
      userRole: cp.role,
      progress: Math.floor(Math.random() * 100), // TODO: Calculate real progress
      startDate: cp.project.startDate,
      endDate: cp.project.endDate
    }))
    
    // Get recent tasks
    const recentTasks = await Task.find({ 
      assigneeId: userId,
      projectId: { $in: projectIds }
    })
      .populate('projectId', 'name')
      .sort({ updatedAt: -1 })
      .limit(5)
      .lean()
    
    // Format recent tasks
    const formattedRecentTasks = recentTasks.map(task => ({
      _id: task._id,
      title: task.title,
      projectName: task.projectId?.name || 'Unknown Project',
      dueDate: task.dueDate,
      status: task.status,
      priority: task.priority
    }))
    
    // Calculate performance metrics
    const thisMonthTasks = await Task.find({
      assigneeId: userId,
      projectId: { $in: projectIds },
      createdAt: { $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) }
    })
    
    const thisMonthCompleted = thisMonthTasks.filter(task => task.status === 'Completed')
    const completionRate = thisMonthTasks.length > 0 ? 
      Math.round((thisMonthCompleted.length / thisMonthTasks.length) * 100) : 0
    
    // Get upcoming deadlines (next 7 days)
    const upcomingDeadlines = await Task.find({
      assigneeId: userId,
      projectId: { $in: projectIds },
      dueDate: { 
        $gte: new Date(), 
        $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) 
      },
      status: { $ne: 'Completed' }
    })
    .populate('projectId', 'name')
    .sort({ dueDate: 1 })
    .limit(10)
    .lean()
    
    // Calculate hours logged (placeholder - would need time tracking implementation)
    const hoursLogged = Math.floor(Math.random() * 40) + 20 // Random between 20-60 hours
    
    return {
      stats: {
        totalProjects,
        totalTasks,
        completedTasks,
        overdueTasks,
        inProgressTasks,
        completionRate,
        hoursLogged
      },
      recentProjects,
      recentTasks: formattedRecentTasks,
      upcomingDeadlines
    }
    
  } catch (error) {
    console.error('Error in getContributorDashboard service:', error)
    throw new Error('Failed to retrieve dashboard data')
  }
}

/**
 * Get project details for contributor with role-based permissions
 * @param {string} projectId - Project ID
 * @param {string} userId - User ID
 * @returns {Promise<Object>} Project details with tasks and team members
 */
export const getContributorProjectDetails = async (projectId, userId) => {
  try {
    // Find project and verify user access
    const project = await Project.findById(projectId)
      .populate('teamId', 'name')
      .populate('createdBy', 'firstName lastName')
    
    if (!project) {
      throw new Error('Project not found')
    }
    
    // Check if user is a team member
    const teamMembership = await TeamMember.findOne({
      userId: userId,
      teamId: project.teamId._id,
      status: 'active'
    })
    
    if (!teamMembership) {
      throw new Error('You do not have access to this project')
    }
    
    // Get project tasks based on role
    let tasksQuery = { projectId: projectId }
    
    // Team Members can only see their own tasks, Team Leaders can see all tasks
    if (teamMembership.role === 'Team Member') {
      tasksQuery.assigneeId = userId
    }
    
    const tasks = await Task.find(tasksQuery)
      .populate('assigneeId', 'firstName lastName')
      .populate('assignedBy', 'firstName lastName')
      .sort({ createdAt: -1 })
    
    // Get team members (only for Team Leaders)
    let teamMembers = []
    if (teamMembership.role === 'Team Leader') {
      teamMembers = await TeamMember.find({
        teamId: project.teamId._id,
        status: 'active'
      })
      .populate('userId', 'firstName lastName email jobRole')
      .select('userId role availability')
    }
    
    // Get project statistics
    const totalTasks = await Task.countDocuments({ projectId: projectId })
    const completedTasks = await Task.countDocuments({ 
      projectId: projectId, 
      status: 'Completed' 
    })
    const overdueTasks = await Task.countDocuments({
      projectId: projectId,
      dueDate: { $lt: new Date() },
      status: { $ne: 'Completed' }
    })
    
    return {
      project: {
        ...project.toObject(),
        userRole: teamMembership.role,
        totalTasks,
        completedTasks,
        overdueTasks,
        progress: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
      },
      tasks,
      teamMembers
    }
    
  } catch (error) {
    console.error('Error in getContributorProjectDetails service:', error)
    throw error
  }
}

/**
 * Get user's role in a specific project
 * @param {string} userId - User ID
 * @param {string} projectId - Project ID
 * @returns {Promise<string|null>} User's role or null if not a member
 */
export const getUserProjectRole = async (userId, projectId) => {
  try {
    const project = await Project.findById(projectId)
    if (!project) return null
    
    const membership = await TeamMember.findOne({
      userId: userId,
      teamId: project.teamId,
      status: 'active'
    })
    
    return membership ? membership.role : null
    
  } catch (error) {
    console.error('Error in getUserProjectRole service:', error)
    return null
  }
}

/**
 * Get team members for a contributor across all their projects
 * @param {string} userId - User ID
 * @returns {Promise<Array>} Array of team members with project information
 */
export const getContributorTeamMembers = async (userId) => {
  try {
    console.log(`🔍 Getting team members for contributor: ${userId}`)
    
    // Get projects where user is a contributor
    const contributorProjects = await ContributorProject.find({ 
      contributor: userId,
      status: 'active' 
    }).populate('project', 'name description status')
    
    console.log(`📊 Found ${contributorProjects.length} ContributorProject entries`)
    
    if (contributorProjects.length === 0) {
      // Fallback to Project.teamMembers
      const fallbackProjects = await Project.find({
        'teamMembers.userId': userId,
        status: { $nin: ['Completed', 'Cancelled'] }
      }).populate('teamMembers.userId', 'firstName lastName email jobRole')
      
      console.log(`📊 Found ${fallbackProjects.length} projects in Project.teamMembers fallback`)
      
      if (fallbackProjects.length === 0) {
        return []
      }
      
      // Get all team members from fallback projects
      const allTeamMembers = []
      for (const project of fallbackProjects) {
        for (const teamMember of project.teamMembers) {
          if (teamMember.userId._id.toString() !== userId.toString()) {
            // Get task statistics for this team member
            const totalTasks = await Task.countDocuments({ 
              assigneeId: teamMember.userId._id,
              projectId: project._id 
            })
            const completedTasks = await Task.countDocuments({ 
              assigneeId: teamMember.userId._id,
              projectId: project._id,
              status: 'Completed' 
            })
            const inProgressTasks = await Task.countDocuments({ 
              assigneeId: teamMember.userId._id,
              projectId: project._id,
              status: 'In Progress' 
            })
            
            allTeamMembers.push({
              id: teamMember.userId._id.toString(),
              name: `${teamMember.userId.firstName} ${teamMember.userId.lastName}`,
              email: teamMember.userId.email,
              role: teamMember.role === 'Contributor' ? 'Team Member' : teamMember.role,
              jobRole: teamMember.userId.jobRole || 'Developer',
              project: project.name,
              status: 'active', // Default status
              lastActive: 'Recently',
              tasksCompleted: completedTasks,
              tasksInProgress: inProgressTasks,
              joinDate: teamMember.assignedDate || new Date(),
              skills: ['React', 'Node.js', 'JavaScript'], // Default skills
              phone: null,
              location: null
            })
          }
        }
      }
      
      return allTeamMembers
    }
    
    // Get all team members from ContributorProject entries
    const allTeamMembers = []
    const projectIds = contributorProjects.map(cp => cp.project._id)
    
    // Get all contributors for these projects
    const allContributors = await ContributorProject.find({
      project: { $in: projectIds },
      status: 'active'
    }).populate('contributor', 'firstName lastName email jobRole')
    .populate('project', 'name description status')
    
    for (const contributor of allContributors) {
      if (contributor.contributor._id.toString() !== userId.toString()) {
        // Get task statistics for this contributor
        const totalTasks = await Task.countDocuments({ 
          assigneeId: contributor.contributor._id,
          projectId: contributor.project._id 
        })
        const completedTasks = await Task.countDocuments({ 
          assigneeId: contributor.contributor._id,
          projectId: contributor.project._id,
          status: 'Completed' 
        })
        const inProgressTasks = await Task.countDocuments({ 
          assigneeId: contributor.contributor._id,
          projectId: contributor.project._id,
          status: 'In Progress' 
        })
        
        allTeamMembers.push({
          id: contributor.contributor._id.toString(),
          name: `${contributor.contributor.firstName} ${contributor.contributor.lastName}`,
          email: contributor.contributor.email,
          role: contributor.role,
          jobRole: contributor.contributor.jobRole || 'Developer',
          project: contributor.project.name,
          status: 'active', // Default status
          lastActive: 'Recently',
          tasksCompleted: completedTasks,
          tasksInProgress: inProgressTasks,
          joinDate: contributor.assignedAt || new Date(),
          skills: ['React', 'Node.js', 'JavaScript'], // Default skills
          phone: null,
          location: null
        })
      }
    }
    
    console.log(`📊 Found ${allTeamMembers.length} team members`)
    return allTeamMembers
    
  } catch (error) {
    console.error('Error in getContributorTeamMembers service:', error)
    throw new Error('Failed to retrieve team members')
  }
}

/**
 * Check if user can perform action on task
 * @param {string} userId - User ID
 * @param {string} taskId - Task ID
 * @param {string} action - Action to perform ('view', 'update', 'assign')
 * @returns {Promise<boolean>} Whether user can perform the action
 */
export const canUserPerformTaskAction = async (userId, taskId, action) => {
  try {
    const task = await Task.findById(taskId).populate('projectId')
    if (!task) return false
    
    const userRole = await getUserProjectRole(userId, task.projectId._id)
    if (!userRole) return false
    
    const isAssignee = task.assigneeId.toString() === userId
    const isTeamLeader = userRole === 'Team Leader'
    
    switch (action) {
      case 'view':
        return isAssignee || isTeamLeader
      case 'update':
        return isAssignee || isTeamLeader
      case 'assign':
        return isTeamLeader
      default:
        return false
    }
    
  } catch (error) {
    console.error('Error in canUserPerformTaskAction service:', error)
    return false
  }
}
