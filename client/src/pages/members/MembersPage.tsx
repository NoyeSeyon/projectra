import React, { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Input from '@/components/common/Input'
import Button from '@/components/common/Button'
import { api, getErrorMessage } from '@/services/api'
import { useAuth } from '@/state/AuthContext'
import { 
  Users, 
  UserPlus, 
  Settings, 
  Trash2, 
  Edit3, 
  Search, 
  Filter,
  Plus,
  MoreHorizontal,
  User,
  Crown,
  Shield,
  CheckCircle2,
  AlertCircle,
  Clock,
  Building2,
  UserCheck,
  UserX,
  FolderOpen
} from 'lucide-react'

export default function MembersPage() {
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const projectId = searchParams.get('projectId')
  
  // Main data states
  const [teams, setTeams] = useState<any[]>([])
  const [members, setMembers] = useState<any[]>([])
  const [allUsers, setAllUsers] = useState<any[]>([])
  const [projects, setProjects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Search and filter states
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [teamFilter, setTeamFilter] = useState('')

  // Team management states
  const [showCreateTeam, setShowCreateTeam] = useState(false)
  const [newTeamName, setNewTeamName] = useState('')
  const [newTeamDescription, setNewTeamDescription] = useState('')
  const [creatingTeam, setCreatingTeam] = useState(false)
  const [selectedMembers, setSelectedMembers] = useState<string[]>([])
  const [memberRoles, setMemberRoles] = useState<Record<string, string>>({})

  // Member management states
  const [showAddMember, setShowAddMember] = useState(false)
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null)
  const [availableUsers, setAvailableUsers] = useState<any[]>([])
  const [addingMember, setAddingMember] = useState(false)

  // Edit states
  const [editingMember, setEditingMember] = useState<string | null>(null)
  const [editingTeam, setEditingTeam] = useState<string | null>(null)
  const [newMemberRole, setNewMemberRole] = useState('Member')
  const [savingEdit, setSavingEdit] = useState(false)

  // Per-user project counts based on PM's managed projects
  const [projectCounts, setProjectCounts] = useState<Record<string, number>>({})

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      // Fetch teams
      const { data: teamsData } = await api.get('/teams')
      setTeams(teamsData.teams || [])

      // Fetch all users
      const { data: usersData } = await api.get('/users')
      const users = usersData.users || []
      setAllUsers(users)

      // Fetch projects
      const { data: projectsData } = await api.get('/projects')
      setProjects(projectsData.projects || [])

      // Fetch team members for all teams
      const teamMembersPromises = (teamsData.teams || []).map(async (team: any) => {
        try {
          const { data: membersData } = await api.get(`/teams/${team._id}/members`)
          return { teamId: team._id, members: membersData.members || [] }
        } catch (err) {
          return { teamId: team._id, members: [] }
        }
      })
      
      const teamMembersResults = await Promise.all(teamMembersPromises)
      const allMembers = teamMembersResults.flatMap(result => 
        result.members.map((member: any) => ({
          ...member,
          teamId: result.teamId
        }))
      )
      console.log('All team members:', allMembers)
      setMembers(allMembers)

      // Compute per-user counts for how many of this PM's projects they are in
      if (user?.role === 'ProjectManager') {
        try {
          const { data: projData } = await api.get('/projects')
          const managed = (projData.projects || []).filter((p: any) => {
            const pmMatch = String(p.projectManager || '') === String(user.id)
            const legacyMatch = Array.isArray(p.managers) && p.managers.map(String).includes(String(user.id))
            return pmMatch || legacyMatch
          })
          const counts: Record<string, number> = {}
          for (const p of managed) {
            const setIds = new Set<string>()
            ;(p.members || []).forEach((id: any) => setIds.add(String(id)))
            ;(p.managers || []).forEach((id: any) => setIds.add(String(id)))
            ;(p.teamLeaders || []).forEach((id: any) => setIds.add(String(id)))
            if (p.projectManager) setIds.add(String(p.projectManager))
            if (Array.isArray(p.teamMembers)) {
              for (const tm of p.teamMembers) {
                if (tm?.userId) setIds.add(String(tm.userId))
              }
            }
            for (const uid of setIds) {
              counts[uid] = (counts[uid] || 0) + 1
            }
          }
          setProjectCounts(counts)
        } catch (_) {
          // ignore counts errors
        }
      } else {
        setProjectCounts({})
      }
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const roles = ['Admin', 'ProjectManager', 'Contributor']
  const statuses = ['active', 'inactive', 'suspended']
  const contributorRoles = ['SE', 'QA', 'UI/UX', 'Developer', 'OPS']

  const canManageAdmin = user?.role === 'Admin'
  const isPM = user?.role === 'ProjectManager'
  const canManageTeams = user?.role === 'Admin' || user?.role === 'ProjectManager'

  // Helper function to get project name for a team
  const getTeamProjectName = (teamId: string) => {
    const project = projects.find(p => p.teamId === teamId)
    return project ? project.name : 'No Project Assigned'
  }

  // Filter teams by project if projectId is provided
  const filteredTeams = useMemo(() => {
    if (!projectId) return teams
    return teams.filter(team => team.projectId === projectId)
  }, [teams, projectId])

  // Helper function to check if a member is a team leader
  const isTeamLeader = (member: any) => {
    console.log('Checking team leader for member:', member.userId?.firstName, 'role:', member.role)
    return member.role === 'Manager' || member.role === 'Owner'
  }

  // Filter members based on search and filters
  const filteredMembers = useMemo(() => {
    let filtered = members

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(member => 
        member.userId?.firstName?.toLowerCase().includes(query) ||
        member.userId?.lastName?.toLowerCase().includes(query) ||
        member.userId?.email?.toLowerCase().includes(query)
      )
    }

    if (roleFilter) {
      filtered = filtered.filter(member => member.role === roleFilter)
    }

    if (statusFilter) {
      filtered = filtered.filter(member => member.userId?.status === statusFilter)
    }

    if (teamFilter) {
      filtered = filtered.filter(member => member.teamId === teamFilter)
    }

    return filtered
  }, [members, searchQuery, roleFilter, statusFilter, teamFilter])

  // Get members for a specific team
  const getTeamMembers = (teamId: string) => {
    return members.filter(member => member.teamId === teamId)
  }

  // Get available users (not in any team or not in selected team)
  const getAvailableUsers = (teamId?: string) => {
    const teamMemberIds = teamId 
      ? getTeamMembers(teamId).map(m => m.userId?._id)
      : members.map(m => m.userId?._id)
    
    return allUsers.filter(user => !teamMemberIds.includes(user._id))
  }

  // Team management functions
  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTeamName.trim()) return
    
    setCreatingTeam(true)
    setError(null)
    try {
      // First create the team
      const { data: teamData } = await api.post('/teams', {
        name: newTeamName.trim(),
        description: newTeamDescription.trim()
      })
      
      // Then add selected members to the team
      if (selectedMembers.length > 0) {
        const memberData = selectedMembers.map(userId => ({
          userId,
          role: memberRoles[userId] || 'Member'
        }))
        
        await api.post(`/teams/${teamData.team._id}/members`, {
          userIds: selectedMembers,
          role: 'Member' // Default role, will be updated per member
        })
      }
      
      // Reset form
      setNewTeamName('')
      setNewTeamDescription('')
      setSelectedMembers([])
      setMemberRoles({})
      setShowCreateTeam(false)
      await fetchData()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setCreatingTeam(false)
    }
  }

  const handleDeleteTeam = async (teamId: string) => {
    if (!confirm('Are you sure you want to delete this team? This will remove all team members.')) return
    
    try {
      await api.delete(`/teams/${teamId}`)
      await fetchData()
    } catch (err) {
      alert(getErrorMessage(err))
    }
  }

  const handleAddMemberToTeam = async (teamId: string, userId: string, role: string) => {
    setAddingMember(true)
    try {
      await api.post(`/teams/${teamId}/members`, {
        userIds: [userId],
        role
      })
      await fetchData()
    } catch (err) {
      alert(getErrorMessage(err))
    } finally {
      setAddingMember(false)
    }
  }

  const handleRemoveMemberFromTeam = async (teamId: string, userId: string) => {
    if (!confirm('Are you sure you want to remove this member from the team?')) return
    
    try {
      await api.delete(`/teams/${teamId}/members/${userId}`)
      await fetchData()
    } catch (err) {
      alert(getErrorMessage(err))
    }
  }

  const handleUpdateMemberRole = async (teamId: string, userId: string, newRole: string) => {
    setSavingEdit(true)
    try {
      // Remove and re-add with new role
      await api.delete(`/teams/${teamId}/members/${userId}`)
      await api.post(`/teams/${teamId}/members`, {
        userIds: [userId],
        role: newRole
      })
      setEditingMember(null)
      await fetchData()
    } catch (err) {
      alert(getErrorMessage(err))
    } finally {
      setSavingEdit(false)
    }
  }


  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <Users className="h-8 w-8 text-blue-600" />
                Team Management
              </h1>
              <p className="text-gray-600 mt-2">
                {isPM ? 'Manage your project teams and members' : 'Manage all teams and members'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                onClick={() => setShowCreateTeam(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Create Team
              </Button>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex-1 min-w-64">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search members by name or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                  />
                </div>
              </div>
              
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
              >
                <option value="">All Roles</option>
                {contributorRoles.map(role => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
              >
                <option value="">All Status</option>
                {statuses.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>

              <select
                value={teamFilter}
                onChange={(e) => setTeamFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
              >
                <option value="">All Teams</option>
                {teams.map(team => (
                  <option key={team._id} value={team._id}>{team.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <span className="text-red-800">{error}</span>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600">Loading teams and members...</span>
          </div>
        )}

        {/* Project Filter Info */}
        {projectId && !loading && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center space-x-2">
              <FolderOpen className="h-4 w-4 text-blue-600" />
              <span className="text-sm text-blue-800">
                Showing teams for project: <strong>{projects.find(p => p._id === projectId)?.name || 'Unknown Project'}</strong>
              </span>
            </div>
          </div>
        )}

        {/* Teams Grid - Trello Style */}
        {!loading && (
          <div className="flex gap-6 overflow-x-auto pb-4">
            {filteredTeams.map(team => {
              const teamMembers = getTeamMembers(team._id)
              const availableUsers = getAvailableUsers(team._id)
              
              return (
                <div key={team._id} className="bg-white rounded-xl shadow-sm border border-gray-200 w-80 flex-shrink-0 min-h-[600px] flex flex-col">
                  {/* Team Header */}
                  <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-4 text-white rounded-t-xl">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg truncate">{team.name}</h3>
                        {team.description && (
                          <p className="text-blue-100 text-sm mt-1 truncate">{team.description}</p>
                        )}
                        {/* Working Project */}
                        <div className="flex items-center gap-1 mt-2">
                          <FolderOpen className="h-3 w-3 text-blue-200" />
                          <span className="text-blue-200 text-xs">
                            {getTeamProjectName(team._id)}
                          </span>
                        </div>
                      </div>
                      {canManageTeams && (
                        <div className="flex items-center gap-1 ml-2">
                          <button
                            onClick={() => setSelectedTeam(team._id)}
                            className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                            title="Manage Members"
                          >
                            <Settings className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteTeam(team._id)}
                            className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                            title="Delete Team"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="bg-white/20 px-2 py-1 rounded-full text-xs font-medium">
                        {teamMembers.length} members
                      </span>
                      {canManageTeams && (
                        <button
                          onClick={() => setSelectedTeam(team._id)}
                          className="text-xs bg-white/20 hover:bg-white/30 px-2 py-1 rounded transition-colors"
                        >
                          Manage
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Team Members */}
                  <div className="flex-1 p-4 space-y-3 overflow-y-auto">
                    {teamMembers.map(member => (
                      <div key={`${member.teamId}-${member.userId?._id}`} className="bg-gray-50 rounded-lg p-3 hover:bg-gray-100 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <div className="h-10 w-10 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                              {(member.userId?.firstName?.[0] || 'U').toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-gray-900 truncate">
                                {member.userId?.firstName} {member.userId?.lastName}
                              </div>
                              <div className="text-xs text-gray-500 truncate">{member.userId?.email}</div>
                              <div className="flex items-center gap-2 mt-1">
                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                  member.userId?.jobRole === 'SE' ? 'bg-blue-100 text-blue-800' :
                                  member.userId?.jobRole === 'QA' ? 'bg-green-100 text-green-800' :
                                  member.userId?.jobRole === 'UI/UX' ? 'bg-purple-100 text-purple-800' :
                                  member.userId?.jobRole === 'Developer' ? 'bg-orange-100 text-orange-800' :
                                  member.userId?.jobRole === 'OPS' ? 'bg-gray-100 text-gray-800' :
                                  'bg-gray-100 text-gray-800'
                                }`}>
                                  {member.userId?.jobRole || 'Contributor'}
                                </span>
                                {/* Team Leader Badge */}
                                {isTeamLeader(member) && (
                                  <span className="flex items-center gap-1 px-2 py-0.5 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                                    <Crown className="h-3 w-3" />
                                    Leader
                                  </span>
                                )}
                                {isPM && projectCounts[member.userId?._id] && (
                                  <span className="text-xs text-blue-600">
                                    {projectCounts[member.userId?._id]} projects
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          {canManageTeams && (
                            <div className="flex items-center gap-1 ml-2">
                              {editingMember === `${member.teamId}-${member.userId?._id}` ? (
                                <div className="flex items-center gap-1">
                                  <select
                                    value={newMemberRole}
                                    onChange={(e) => setNewMemberRole(e.target.value)}
                                    className="text-xs px-2 py-1 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                                  >
                                    {contributorRoles.map(role => (
                                      <option key={role} value={role}>{role}</option>
                                    ))}
                                  </select>
                                  <button
                                    onClick={() => handleUpdateMemberRole(member.teamId, member.userId?._id, newMemberRole)}
                                    disabled={savingEdit}
                                    className="text-green-600 hover:text-green-700 text-xs px-1"
                                  >
                                    ✓
                                  </button>
                                  <button
                                    onClick={() => setEditingMember(null)}
                                    className="text-gray-500 hover:text-gray-700 text-xs px-1"
                                  >
                                    ✕
                                  </button>
                                </div>
                              ) : (
                                <>
                                  <button
                                    onClick={() => {
                                      setEditingMember(`${member.teamId}-${member.userId?._id}`)
                                      setNewMemberRole(member.userId?.jobRole || 'SE')
                                    }}
                                    className="p-1 text-gray-400 hover:text-blue-600 rounded transition-colors"
                                    title="Edit Role"
                                  >
                                    <Edit3 className="h-3 w-3" />
                                  </button>
                                  <button
                                    onClick={() => handleRemoveMemberFromTeam(member.teamId, member.userId?._id)}
                                    className="p-1 text-gray-400 hover:text-red-600 rounded transition-colors"
                                    title="Remove Member"
                                  >
                                    <UserX className="h-3 w-3" />
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}

                    {/* Add Member Section */}
                    {canManageTeams && availableUsers.length > 0 && (
                      <div className="border-t pt-3">
                        <div className="text-xs text-gray-500 mb-2 font-medium">Add Member:</div>
                        <div className="space-y-2">
                          {availableUsers.slice(0, 2).map(user => (
                            <div key={user._id} className="flex items-center justify-between p-2 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
                              <div className="flex items-center gap-2 flex-1 min-w-0">
                                <div className="h-8 w-8 bg-gray-300 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0">
                                  {user.firstName?.[0] || 'U'}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="text-sm text-gray-700 truncate">
                                    {user.firstName} {user.lastName}
                                  </div>
                                  <div className="text-xs text-gray-500 truncate">{user.email}</div>
                                </div>
                              </div>
                              <button
                                onClick={() => handleAddMemberToTeam(team._id, user._id, 'Member')}
                                disabled={addingMember}
                                className="text-xs bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition-colors flex-shrink-0"
                              >
                                {addingMember ? 'Adding...' : 'Add'}
                              </button>
                            </div>
                          ))}
                          {availableUsers.length > 2 && (
                            <div className="text-xs text-gray-500 text-center py-2">
                              +{availableUsers.length - 2} more available
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {teamMembers.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <Users className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                        <p className="text-sm font-medium">No members in this team</p>
                        <p className="text-xs text-gray-400 mt-1">Add members to get started</p>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Member Management Modal */}
        {selectedTeam && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Manage Team Members
                </h3>
                <button
                  onClick={() => setSelectedTeam(null)}
                  className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  ✕
                </button>
              </div>
              
              {(() => {
                const team = teams.find(t => t._id === selectedTeam)
                const teamMembers = getTeamMembers(selectedTeam)
                const availableUsers = getAvailableUsers(selectedTeam)
                
                return (
                  <div className="space-y-6">
                    {/* Current Members */}
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Current Members ({teamMembers.length})</h4>
                      <div className="space-y-2 max-h-60 overflow-y-auto">
                        {teamMembers.map(member => (
                          <div key={`${member.teamId}-${member.userId?._id}`} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full flex items-center justify-center text-white font-semibold">
                                {(member.userId?.firstName?.[0] || 'U').toUpperCase()}
                              </div>
                              <div>
                                <div className="font-medium text-gray-900">
                                  {member.userId?.firstName} {member.userId?.lastName}
                                </div>
                                <div className="text-xs text-gray-500">{member.userId?.email}</div>
                                <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium mt-1 ${
                                  member.userId?.jobRole === 'SE' ? 'bg-blue-100 text-blue-800' :
                                  member.userId?.jobRole === 'QA' ? 'bg-green-100 text-green-800' :
                                  member.userId?.jobRole === 'UI/UX' ? 'bg-purple-100 text-purple-800' :
                                  member.userId?.jobRole === 'Developer' ? 'bg-orange-100 text-orange-800' :
                                  member.userId?.jobRole === 'OPS' ? 'bg-gray-100 text-gray-800' :
                                  'bg-gray-100 text-gray-800'
                                }`}>
                                  {member.userId?.jobRole || 'Contributor'}
                                </span>
                              </div>
                            </div>
                            <button
                              onClick={() => handleRemoveMemberFromTeam(member.teamId, member.userId?._id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Remove Member"
                            >
                              <UserX className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                        {teamMembers.length === 0 && (
                          <div className="text-center py-8 text-gray-500">
                            <Users className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                            <p className="text-sm">No members in this team</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Available Members */}
                    {availableUsers.length > 0 && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-3">Available Members ({availableUsers.length})</h4>
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                          {availableUsers.map(user => (
                            <div key={user._id} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                              <div className="flex items-center gap-3">
                                <div className="h-10 w-10 bg-gray-300 rounded-full flex items-center justify-center text-white font-semibold">
                                  {user.firstName?.[0] || 'U'}
                                </div>
                                <div>
                                  <div className="font-medium text-gray-900">
                                    {user.firstName} {user.lastName}
                                  </div>
                                  <div className="text-xs text-gray-500">{user.email}</div>
                                  <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium mt-1 ${
                                    user.jobRole === 'SE' ? 'bg-blue-100 text-blue-800' :
                                    user.jobRole === 'QA' ? 'bg-green-100 text-green-800' :
                                    user.jobRole === 'UI/UX' ? 'bg-purple-100 text-purple-800' :
                                    user.jobRole === 'Developer' ? 'bg-orange-100 text-orange-800' :
                                    user.jobRole === 'OPS' ? 'bg-gray-100 text-gray-800' :
                                    'bg-gray-100 text-gray-800'
                                  }`}>
                                    {user.jobRole || 'Contributor'}
                                  </span>
                                </div>
                              </div>
                              <button
                                onClick={() => handleAddMemberToTeam(selectedTeam, user._id, 'Member')}
                                disabled={addingMember}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                              >
                                {addingMember ? 'Adding...' : 'Add'}
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )
              })()}
            </div>
          </div>
        )}

        {/* Create Team Modal */}
        {showCreateTeam && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Team</h3>
              <form onSubmit={handleCreateTeam}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Team Name *
                    </label>
                    <input
                      type="text"
                      value={newTeamName}
                      onChange={(e) => setNewTeamName(e.target.value)}
                      placeholder="Enter team name..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <textarea
                      value={newTeamDescription}
                      onChange={(e) => setNewTeamDescription(e.target.value)}
                      placeholder="Enter team description..."
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                    />
                  </div>
                  
                  {/* Member Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Add Members to Team
                    </label>
                    <div className="border border-gray-300 rounded-lg p-3 max-h-48 overflow-y-auto">
                      {allUsers.filter(user => user.role === 'Contributor').map(user => (
                        <div key={user._id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={selectedMembers.includes(user._id)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedMembers([...selectedMembers, user._id])
                                  setMemberRoles({...memberRoles, [user._id]: user.jobRole || 'SE'})
                                } else {
                                  setSelectedMembers(selectedMembers.filter(id => id !== user._id))
                                  const newRoles = {...memberRoles}
                                  delete newRoles[user._id]
                                  setMemberRoles(newRoles)
                                }
                              }}
                              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <div className="h-8 w-8 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                              {(user.firstName?.[0] || 'U').toUpperCase()}
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">
                                {user.firstName} {user.lastName}
                              </div>
                              <div className="text-xs text-gray-500">{user.email}</div>
                            </div>
                          </div>
                          {selectedMembers.includes(user._id) && (
                            <select
                              value={memberRoles[user._id] || user.jobRole || 'SE'}
                              onChange={(e) => setMemberRoles({...memberRoles, [user._id]: e.target.value})}
                              className="text-xs px-2 py-1 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                            >
                              {contributorRoles.map(role => (
                                <option key={role} value={role}>{role}</option>
                              ))}
                            </select>
                          )}
                        </div>
                      ))}
                      {allUsers.filter(user => user.role === 'Contributor').length === 0 && (
                        <div className="text-center py-4 text-gray-500">
                          <Users className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                          <p className="text-sm">No contributors available</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 mt-6">
                  <Button
                    type="submit"
                    disabled={creatingTeam || !newTeamName.trim()}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                  >
                    {creatingTeam ? 'Creating...' : 'Create Team'}
                  </Button>
                  <Button
                    type="button"
                    onClick={() => {
                      setShowCreateTeam(false)
                      setNewTeamName('')
                      setNewTeamDescription('')
                      setSelectedMembers([])
                      setMemberRoles({})
                    }}
                    className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && teams.length === 0 && (
          <div className="text-center py-12">
            <Users className="h-16 w-16 mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Teams Yet</h3>
            <p className="text-gray-500 mb-6">Create your first team to start managing members</p>
            <Button
              onClick={() => setShowCreateTeam(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Team
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
