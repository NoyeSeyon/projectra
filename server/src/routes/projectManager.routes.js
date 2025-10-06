import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { ProjectManagerController } from '../controllers/projectManager.controller.js';

const router = express.Router();

router.get('/projects/:projectId/overview', requireAuth, (req, res) => ProjectManagerController.getProjectOverview(req, res));
router.get('/projects/:projectId/workload', requireAuth, (req, res) => ProjectManagerController.getWorkloadAnalysis(req, res));
router.post('/projects/:projectId/members', requireAuth, (req, res) => ProjectManagerController.addTeamMember(req, res));
router.delete('/projects/:projectId/members/:memberId', requireAuth, (req, res) => ProjectManagerController.removeTeamMember(req, res));
router.post('/projects/:projectId/main-tasks', requireAuth, (req, res) => ProjectManagerController.createMainTask(req, res));
router.put('/projects/:projectId/timeline', requireAuth, (req, res) => ProjectManagerController.updateProjectTimeline(req, res));

// List assignments of a given user across projects with performance snapshot
router.get('/users/:userId/assignments', requireAuth, (req, res) => ProjectManagerController.getUserAssignments(req, res));

export default router;
