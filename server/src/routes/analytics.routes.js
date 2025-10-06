import express from 'express'
import { getAnalytics, generateAIAnalysisController } from '../controllers/analytics.controller.js'
import { requireAuth, requireRoles } from '../middleware/auth.js'

const router = express.Router()

// Admin analytics routes
router.get('/admin/analytics', requireAuth, requireRoles('Admin'), getAnalytics)
router.post('/admin/analytics/ai-analysis', requireAuth, requireRoles('Admin'), generateAIAnalysisController)

export default router
