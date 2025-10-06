import express from 'express'
import { 
  getAllIssues, 
  createIssue, 
  updateIssue, 
  deleteIssue, 
  getIssueById,
  addSubtaskToIssue,
  updateSubtaskStatus 
} from '../controllers/issues.controller.js'
import { requireAuth, requireRoles } from '../middleware/auth.js'

const router = express.Router()

// Public routes (authenticated users)
router.post('', requireAuth, createIssue)
router.get('/:id', requireAuth, getIssueById)
router.post('/:id/subtasks', requireAuth, addSubtaskToIssue)
router.put('/:id/subtasks/:subtaskId', requireAuth, updateSubtaskStatus)

// Admin routes
router.get('/admin/all', requireAuth, requireRoles('Admin'), getAllIssues)
router.put('/admin/:id', requireAuth, requireRoles('Admin'), updateIssue)
router.delete('/admin/:id', requireAuth, requireRoles('Admin'), deleteIssue)

export default router
