import express from 'express'
import {
  getContributorProjects as getContributorProjectsService,
  getContributorTasks as getContributorTasksService,
  createSubTask as createSubTaskService,
  assignSubTask as assignSubTaskService,
  updateTaskStatus as updateTaskStatusService,
  getAvailableTeamMembers as getAvailableTeamMembersService,
  getContributorDashboard as getContributorDashboardService,
  getContributorProjectDetails as getContributorProjectDetailsService,
  getContributorTeamMembers as getContributorTeamMembersService
} from '../services/contributorService.js'

/**
 * Contributor Controller
 * Handles HTTP requests for contributor-specific operations
 */

// Get projects where user is a contributor (Team Leader or Team Member)
export const getContributorProjects = async (req, res) => {
  try {
    const userId = req.user.id
    const projects = await getContributorProjectsService(userId)
    
    res.status(200).json({
      success: true,
      data: projects,
      message: projects.length > 0 ? 'Contributor projects retrieved successfully' : 'No projects found for this contributor'
    })
    
  } catch (error) {
    console.error('Error getting contributor projects:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve contributor projects',
      error: error.message
    })
  }
}

// Get all tasks assigned to contributor across all projects
export const getContributorTasks = async (req, res) => {
  try {
    const userId = req.user.id
    const { status, projectId, priority, limit, offset } = req.query
    
    const filters = { status, projectId, priority, limit, offset }
    const tasks = await getContributorTasksService(userId, filters)
    
    res.status(200).json({
      success: true,
      data: tasks,
      message: 'Contributor tasks retrieved successfully'
    })
    
  } catch (error) {
    console.error('Error getting contributor tasks:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve contributor tasks',
      error: error.message
    })
  }
}

// Create sub-task (Team Leader only)
export const createSubTask = async (req, res) => {
  try {
    const userId = req.user.id
    const { mainTaskId, ...subTaskData } = req.body
    
    const subTask = await createSubTaskService(mainTaskId, subTaskData, userId)
    
    res.status(201).json({
      success: true,
      data: subTask,
      message: 'Sub-task created successfully'
    })
    
  } catch (error) {
    console.error('Error creating sub-task:', error)
    res.status(error.message.includes('Only Team Leaders') || error.message.includes('Assignee must be') ? 403 : 500).json({
      success: false,
      message: 'Failed to create sub-task',
      error: error.message
    })
  }
}

// Assign sub-task to team member (Team Leader only)
export const assignSubTask = async (req, res) => {
  try {
    const userId = req.user.id
    const { subTaskId } = req.params
    const { assigneeId } = req.body
    
    const updatedSubTask = await assignSubTaskService(subTaskId, assigneeId, userId)
    
    res.status(200).json({
      success: true,
      data: updatedSubTask,
      message: 'Sub-task assigned successfully'
    })
    
  } catch (error) {
    console.error('Error assigning sub-task:', error)
    res.status(error.message.includes('Only Team Leaders') || error.message.includes('Assignee must be') ? 403 : 500).json({
      success: false,
      message: 'Failed to assign sub-task',
      error: error.message
    })
  }
}

// Update task status (Team Member can update their own tasks, Team Leader can update any task in their project)
export const updateTaskStatus = async (req, res) => {
  try {
    const userId = req.user.id
    const { taskId } = req.params
    const { status, actualHours, notes } = req.body
    
    const additionalData = { actualHours, notes }
    const updatedTask = await updateTaskStatusService(taskId, status, userId, additionalData)
    
    res.status(200).json({
      success: true,
      data: updatedTask,
      message: 'Task status updated successfully'
    })
    
  } catch (error) {
    console.error('Error updating task status:', error)
    res.status(error.message.includes('You can only update') ? 403 : 500).json({
      success: false,
      message: 'Failed to update task status',
      error: error.message
    })
  }
}

// Get available team members for task assignment (Team Leader only)
export const getAvailableTeamMembers = async (req, res) => {
  try {
    const userId = req.user.id
    const { projectId } = req.params
    
    const teamMembers = await getAvailableTeamMembersService(projectId, userId)
    
    res.status(200).json({
      success: true,
      data: teamMembers,
      message: 'Available team members retrieved successfully'
    })
    
  } catch (error) {
    console.error('Error getting available team members:', error)
    res.status(error.message.includes('Only Team Leaders') ? 403 : 500).json({
      success: false,
      message: 'Failed to retrieve team members',
      error: error.message
    })
  }
}

// Get contributor dashboard statistics
export const getContributorDashboard = async (req, res) => {
  try {
    const userId = req.user.id
    
    const dashboardData = await getContributorDashboardService(userId)
    
    res.status(200).json({
      success: true,
      data: dashboardData,
      message: 'Contributor dashboard data retrieved successfully'
    })
    
  } catch (error) {
    console.error('Error getting contributor dashboard:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve dashboard data',
      error: error.message
    })
  }
}

// Get project details for contributor (with role-based permissions)
export const getContributorProjectDetails = async (req, res) => {
  try {
    const userId = req.user.id
    const { projectId } = req.params
    
    const projectData = await getContributorProjectDetailsService(projectId, userId)
    
    res.status(200).json({
      success: true,
      data: projectData,
      message: 'Project details retrieved successfully'
    })
    
  } catch (error) {
    console.error('Error getting project details:', error)
    res.status(error.message.includes('You do not have access') ? 403 : 500).json({
      success: false,
      message: 'Failed to retrieve project details',
      error: error.message
    })
  }
}

// Get team members for contributor
export const getContributorTeamMembers = async (req, res) => {
  try {
    const userId = req.user.id
    
    const teamMembers = await getContributorTeamMembersService(userId)
    
    res.status(200).json({
      success: true,
      data: teamMembers,
      message: 'Team members retrieved successfully'
    })
    
  } catch (error) {
    console.error('Error getting team members:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve team members',
      error: error.message
    })
  }
}