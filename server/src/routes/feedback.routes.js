import express from 'express'
import { 
  getAllFeedbacks, 
  createFeedback, 
  updateFeedback, 
  deleteFeedback, 
  getFeedbackById,
  addCommentToFeedback,
  updateFeedbackVotes 
} from '../controllers/feedback.controller.js'
import { requireAuth, requireRoles } from '../middleware/auth.js'

const router = express.Router()

// Public routes (authenticated users)
router.post('', requireAuth, createFeedback)
router.get('/:id', requireAuth, getFeedbackById)
router.put('/:id/vote', requireAuth, updateFeedbackVotes)
router.post('/:id/comments', requireAuth, addCommentToFeedback)

// Admin routes
router.get('/admin/all', requireAuth, requireRoles('Admin'), getAllFeedbacks)
router.put('/admin/:id', requireAuth, requireRoles('Admin'), updateFeedback)
router.delete('/admin/:id', requireAuth, requireRoles('Admin'), deleteFeedback)

export default router