import express from 'express'
import { getPlans, createPlan, updatePlan, deletePlan, getPlanById } from '../controllers/plans.controller.js'
import { requireAuth, requireRoles } from '../middleware/auth.js'

const router = express.Router()

// Admin plans routes
router.get('/admin/plans', requireAuth, requireRoles('Admin'), getPlans)
router.post('/admin/plans', requireAuth, requireRoles('Admin'), createPlan)
router.get('/admin/plans/:id', requireAuth, requireRoles('Admin'), getPlanById)
router.put('/admin/plans/:id', requireAuth, requireRoles('Admin'), updatePlan)
router.delete('/admin/plans/:id', requireAuth, requireRoles('Admin'), deletePlan)

export default router
