import express from 'express'
import { 
  getAllFeedbacks, 
  updateFeedback, 
  deleteFeedback 
} from '../controllers/feedback.controller.js'
import { 
  getAllIssues, 
  updateIssue, 
  deleteIssue 
} from '../controllers/issues.controller.js'
import { requireAuth, requireRoles } from '../middleware/auth.js'

const router = express.Router()

// Admin Feedback Management Routes
router.get('/feedback', requireAuth, requireRoles('Admin'), getAllFeedbacks)
router.put('/feedback/:id', requireAuth, requireRoles('Admin'), updateFeedback)
router.delete('/feedback/:id', requireAuth, requireRoles('Admin'), deleteFeedback)

// Admin Issues Management Routes
router.get('/issues', requireAuth, requireRoles('Admin'), getAllIssues)
router.put('/issues/:id', requireAuth, requireRoles('Admin'), updateIssue)
router.delete('/issues/:id', requireAuth, requireRoles('Admin'), deleteIssue)

export default router
