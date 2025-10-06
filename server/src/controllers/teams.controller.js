import { Team } from '../models/Team.js';
import { TeamMember } from '../models/TeamMember.js';
import { audit } from '../utils/audit.js';

export async function createTeam(req, res) {
  try {
    const { name, description, companyId, projectId, tags, parentTeamId } = req.body;
    
    console.log('Creating team with data:', { name, description, companyId, projectId, tags, parentTeamId });
    
    // Check if team with same name already exists for the same company
    if (companyId) {
      const existingTeam = await Team.findOne({ name, companyId });
      if (existingTeam) {
        return res.status(409).json({ 
          success: false, 
          message: 'Team with this name already exists for this company' 
        });
      }
    }
    
    const team = await Team.create({ name, description, companyId, projectId, tags, parentTeamId });
    await audit(req, 'team.create', 'Team', team._id.toString());
    
    console.log('Team created successfully:', team._id);
    res.status(201).json({ team });
  } catch (error) {
    console.error('Error creating team:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to create team',
      error: error.message 
    });
  }
}

export async function listTeams(req, res) {
  const { companyId, q } = req.query;
  const filter = {};
  if (companyId) filter.companyId = companyId;
  if (q) filter.name = new RegExp(q, 'i');
  const teams = await Team.find(filter).lean();
  res.json({ teams });
}

export async function addMembers(req, res) {
  const { teamId } = req.params;
  const { userIds, role } = req.body; // userIds: []
  const ops = (userIds || []).map(userId => ({ updateOne: { filter: { teamId, userId }, update: { teamId, userId, role: role || 'Member' }, upsert: true } }));
  if (ops.length) await TeamMember.bulkWrite(ops);
  await audit(req, 'team.add_members', 'Team', teamId, { count: (userIds || []).length });
  res.json({ added: (userIds || []).length });
}

export async function removeMember(req, res) {
  const { teamId, userId } = req.params;
  await TeamMember.deleteOne({ teamId, userId });
  await audit(req, 'team.remove_member', 'Team', teamId, { userId });
  res.json({ ok: true });
}

export async function updateMemberRole(req, res) {
  try {
    const { teamId, userId } = req.params;
    const { role } = req.body;
    
    console.log('Updating member role:', { teamId, userId, role });
    
    const updatedMember = await TeamMember.findOneAndUpdate(
      { teamId, userId },
      { role },
      { new: true }
    ).populate('userId', 'firstName lastName email');
    
    if (!updatedMember) {
      return res.status(404).json({ 
        success: false, 
        message: 'Team member not found' 
      });
    }
    
    await audit(req, 'team.update_member_role', 'Team', teamId, { userId, role });
    res.json({ success: true, member: updatedMember });
  } catch (error) {
    console.error('Error updating member role:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update member role',
      error: error.message 
    });
  }
}

export async function teamMembers(req, res) {
  const { teamId } = req.params;
  const members = await TeamMember.find({ teamId }).populate('userId', 'firstName lastName email role status jobRole').lean();
  res.json({ members });
}

export async function deleteTeam(req, res) {
  const { teamId } = req.params;
  
  // First remove all team members
  await TeamMember.deleteMany({ teamId });
  
  // Then delete the team
  await Team.deleteOne({ _id: teamId });
  
  await audit(req, 'team.delete', 'Team', teamId);
  res.json({ ok: true });
}
