import express from 'express'
import {
  getContributorProjects,
  getContributorTasks,
  createSubTask,
  assignSubTask,
  updateTaskStatus,
  getAvailableTeamMembers,
  getContributorDashboard,
  getContributorProjectDetails,
  getContributorTeamMembers
} from '../controllers/contributor.controller.js'
import { requireAuth } from '../middleware/auth.js'

const router = express.Router()

// Apply authentication middleware to all routes
router.use(requireAuth)

/**
 * Contributor Routes
 * All routes are prefixed with /api/contributor
 */

// Dashboard and overview routes
router.get('/dashboard', getContributorDashboard)

// Project-related routes
router.get('/projects', getContributorProjects)
router.get('/projects/:projectId', getContributorProjectDetails)
router.get('/projects/:projectId/team-members', getAvailableTeamMembers)

// Team-related routes
router.get('/team', getContributorTeamMembers)

// Task-related routes
router.get('/tasks', getContributorTasks)
router.put('/tasks/:taskId/status', updateTaskStatus)

// Sub-task management routes (Team Leader only)
router.post('/subtasks', createSubTask)
router.put('/subtasks/:subTaskId/assign', assignSubTask)

export default router
