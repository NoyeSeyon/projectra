import { Router } from 'express';
import { requireAuth, requireRoles } from '../middleware/auth.js';
import { addMembers, createTeam, listTeams, removeMember, teamMembers, deleteTeam, updateMemberRole } from '../controllers/teams.controller.js';

const router = Router();

router.use(requireAuth);

router.get('/', listTeams);
router.post('/', requireRoles('Admin', 'ProjectManager'), createTeam);
router.delete('/:teamId', requireRoles('Admin', 'ProjectManager'), deleteTeam);
router.post('/:teamId/members', requireRoles('Admin', 'ProjectManager'), addMembers);
router.put('/:teamId/members/:userId', requireRoles('Admin', 'ProjectManager'), updateMemberRole);
router.delete('/:teamId/members/:userId', requireRoles('Admin', 'ProjectManager'), removeMember);
router.get('/:teamId/members', teamMembers);

export default router;
