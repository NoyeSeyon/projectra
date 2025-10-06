import React, { useEffect, useState } from 'react'
import { projectManagerService } from '../../../services/projectManagerService'
import { api } from '../../../services/api'
import { 
  Search, 
  Users, 
  UserPlus, 
  Crown, 
  AlertTriangle, 
  CheckCircle2, 
  X, 
  ArrowRight,
  Building2,
  Shield,
  Code,
  TestTube,
  Palette,
  Settings,
  Clock,
  DollarSign,
  Target,
  Plus,
  Minus,
  Eye,
  UserCheck,
  UserX
} from 'lucide-react'

interface Props {
  projectId: string
  onClose: () => void
  onSuccess: () => void
  variant?: 'modal' | 'panel'
}

const AddMemberModal: React.FC<Props> = ({ projectId, onClose, onSuccess, variant = 'modal' }) => {
  const [userId, setUserId] = useState('')
  const [role, setRole] = useState('Contributor')
  const [hourlyRate, setHourlyRate] = useState<number | ''>('')
  const [maxHoursPerWeek, setMaxHoursPerWeek] = useState<number | ''>('')
  const [memberWeight, setMemberWeight] = useState<number | ''>('')
  const [saving, setSaving] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [mode, setMode] = useState<'individual' | 'team'>('individual')

  // Enhanced search and filtering
  const [searchQuery, setSearchQuery] = useState('')
  const [candidates, setCandidates] = useState<any[]>([])
  const [loadingOptions, setLoadingOptions] = useState(false)
  const [filterTab, setFilterTab] = useState<'all' | 'available' | 'busy'>('all')
  const [selectedCandidate, setSelectedCandidate] = useState<any>(null)

  // Team creation states
  const [selectedMembers, setSelectedMembers] = useState<string[]>([])
  const [newTeamName, setNewTeamName] = useState('')
  const [teamLeaderId, setTeamLeaderId] = useState('')
  const [existingTeams, setExistingTeams] = useState<any[]>([])
  const [selectedExistingTeam, setSelectedExistingTeam] = useState('')
  const [showExistingTeams, setShowExistingTeams] = useState(false)

  // Project conflict management
  const [showConflictResolution, setShowConflictResolution] = useState(false)
  const [userAssignments, setUserAssignments] = useState<any[]>([])
  const [transferFromProjectId, setTransferFromProjectId] = useState('')

  // Role definitions
  const roleDefinitions = [
    { 
      id: 'Team Leader', 
      label: 'Team Leader', 
      icon: Crown, 
      color: 'text-purple-600 bg-purple-50 border-purple-200',
      description: 'Lead and manage team members'
    },
    { 
      id: 'Contributor', 
      label: 'Contributor', 
      icon: Users, 
      color: 'text-gray-600 bg-gray-50 border-gray-200',
      description: 'General project contributor'
    }
  ]

  const fetchCandidates = async () => {
    setLoadingOptions(true)
    try {
      const params: any = { status: 'active' }
      if (searchQuery && searchQuery.length >= 2) params.q = searchQuery
      const { data } = await api.get('/users', { params })
      setCandidates(data.users || [])
    } catch (error) {
      console.error('Failed to fetch candidates:', error)
      setCandidates([])
    } finally {
      setLoadingOptions(false)
    }
  }

  useEffect(() => {
    const timeoutId = setTimeout(fetchCandidates, 300)
    return () => clearTimeout(timeoutId)
  }, [searchQuery])

  // Fetch existing teams
  const fetchExistingTeams = async () => {
    try {
      const { data } = await api.get('/teams')
      setExistingTeams(data.teams || [])
    } catch (error) {
      console.error('Failed to fetch teams:', error)
      setExistingTeams([])
    }
  }

  useEffect(() => {
    if (mode === 'team') {
      fetchExistingTeams()
    }
  }, [mode])

  const fetchUserAssignments = async (userId: string) => {
    try {
      const { data } = await projectManagerService.getUserAssignments(userId)
      setUserAssignments(data.assignments || [])
    } catch (error) {
      console.error('Failed to fetch user assignments:', error)
      setUserAssignments([])
    }
  }

  const handleCandidateSelect = async (candidate: any) => {
    setSelectedCandidate(candidate)
    setUserId(candidate._id)
    
    // Check if user has conflicts
    if (candidate.assignedProjects?.length >= 2) {
      setShowConflictResolution(true)
      await fetchUserAssignments(candidate._id)
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!userId) {
      newErrors.userId = 'Please select a team member'
    }

    if (!role) {
      newErrors.role = 'Please select a role'
    }

    if (memberWeight && (Number(memberWeight) < 1 || Number(memberWeight) > 10)) {
      newErrors.memberWeight = 'Member weight must be between 1 and 10'
    }

    if (hourlyRate && Number(hourlyRate) < 0) {
      newErrors.hourlyRate = 'Hourly rate cannot be negative'
    }

    if (maxHoursPerWeek && (Number(maxHoursPerWeek) < 1 || Number(maxHoursPerWeek) > 168)) {
      newErrors.maxHoursPerWeek = 'Max hours per week must be between 1 and 168'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }
    
    setSaving(true)
    try {
      await projectManagerService.addTeamMember(projectId, {
        userId,
        role,
        hourlyRate: hourlyRate ? Number(hourlyRate) : undefined,
        maxHoursPerWeek: maxHoursPerWeek ? Number(maxHoursPerWeek) : undefined,
        memberWeight: memberWeight ? Number(memberWeight) : undefined
      })
      onSuccess()
    } catch (error: any) {
      console.error('Failed to add member:', error)
      if (error?.response?.status === 409 && error?.response?.data?.code === 'MAX_PROJECTS') {
        setShowConflictResolution(true)
        await fetchUserAssignments(userId)
      } else {
        alert('Failed to add member. Please try again.')
      }
    } finally {
      setSaving(false)
    }
  }

  const handleTransfer = async () => {
    if (!transferFromProjectId) return
    
    setSaving(true)
    try {
      await projectManagerService.addTeamMember(projectId, {
        userId,
        role,
        hourlyRate: hourlyRate ? Number(hourlyRate) : undefined,
        maxHoursPerWeek: maxHoursPerWeek ? Number(maxHoursPerWeek) : undefined,
        memberWeight: memberWeight ? Number(memberWeight) : undefined,
        allowTransfer: true,
        transferFromProjectId,
      })
      onSuccess()
    } catch (error) {
      console.error('Transfer failed:', error)
      alert('Transfer failed. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const toggleTeamMember = (userId: string) => {
    setSelectedMembers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    )
  }

  const createTeam = async () => {
    if (!newTeamName || !teamLeaderId || selectedMembers.length === 0) return
    
    setSaving(true)
    try {
      const { data } = await api.post('/teams', { name: newTeamName })
      const teamId = data.team?._id
      
      if (teamId) {
        // Add team members
        await api.post(`/teams/${teamId}/members`, { 
          userIds: selectedMembers, 
          role: 'Member' 
        })
        
        // Add team leader
        await api.post(`/teams/${teamId}/members`, { 
          userIds: [teamLeaderId], 
          role: 'Manager' 
        })

        // Assign team to project
        await projectManagerService.addTeamMember(projectId, {
          userId: teamId,
          role: 'Team',
          memberWeight: memberWeight ? Number(memberWeight) : 5
        })
      }
      onSuccess()
    } catch (error) {
      console.error('Failed to create team:', error)
      alert('Failed to create team. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const assignExistingTeam = async () => {
    if (!selectedExistingTeam) return
    
    setSaving(true)
    try {
      await projectManagerService.addTeamMember(projectId, {
        userId: selectedExistingTeam,
        role: 'Team',
        memberWeight: memberWeight ? Number(memberWeight) : 5
      })
      onSuccess()
    } catch (error) {
      console.error('Failed to assign team:', error)
      alert('Failed to assign team. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const getAvailabilityColor = (availability: string) => {
    switch (availability) {
      case 'Free':
        return 'text-green-600 bg-green-50 border-green-200'
      case 'Busy':
        return 'text-red-600 bg-red-50 border-red-200'
      default:
        return 'text-yellow-600 bg-yellow-50 border-yellow-200'
    }
  }

  const getAvailabilityIcon = (availability: string) => {
    switch (availability) {
      case 'Free':
        return <UserCheck className="h-4 w-4" />
      case 'Busy':
        return <UserX className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const filteredCandidates = candidates.filter(candidate => {
    if (filterTab === 'available') return candidate.availability === 'Free'
    if (filterTab === 'busy') return candidate.availability !== 'Free'
    return true
  })

  const previewContent = (
    <div className="space-y-6">
      {/* Preview Header */}
      <div className="text-center">
        <div className="mx-auto h-12 w-12 bg-gradient-to-r from-green-500 to-blue-600 rounded-full flex items-center justify-center mb-3">
          <Eye className="h-6 w-6 text-white" />
        </div>
        <h2 className="text-xl font-semibold text-gray-900">Member Preview</h2>
        <p className="text-sm text-gray-600 mt-1">Review member details before adding to project</p>
      </div>

      {/* Member Card Preview */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="h-12 w-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
              {(selectedCandidate?.firstName?.[0] || selectedCandidate?.email?.[0] || 'U').toUpperCase()}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {selectedCandidate?.firstName} {selectedCandidate?.lastName}
              </h3>
              <p className="text-gray-600 text-sm">{selectedCandidate?.email}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
              {role}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
              Weight: {memberWeight || 5}/10
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Users className="h-4 w-4 text-blue-600" />
              <span className="text-gray-600">Job Role:</span>
              <span className="font-medium text-gray-900">
                {selectedCandidate?.jobRole || 'Contributor'}
              </span>
            </div>
            
            <div className="flex items-center space-x-2">
              <DollarSign className="h-4 w-4 text-green-600" />
              <span className="text-gray-600">Hourly Rate:</span>
              <span className="font-medium text-gray-900">
                ${hourlyRate || 'Not set'}
              </span>
            </div>
            
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-orange-600" />
              <span className="text-gray-600">Max Hours/Week:</span>
              <span className="font-medium text-gray-900">
                {maxHoursPerWeek || 'Not set'}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Target className="h-4 w-4 text-purple-600" />
              <span className="text-gray-600">Member Weight:</span>
              <span className="font-medium text-gray-900">
                {memberWeight || 5}/10
              </span>
            </div>
            
            <div className="flex items-center space-x-2">
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getAvailabilityColor(selectedCandidate?.availability)}`}>
                {getAvailabilityIcon(selectedCandidate?.availability)}
                <span className="ml-1">{selectedCandidate?.availability}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end space-x-3">
        <button
          onClick={() => setShowPreview(false)}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-blue-500"
        >
          Back to Edit
        </button>
        <button
          onClick={handleSubmit}
          disabled={saving}
          className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 focus:ring-2 focus:ring-green-500 disabled:opacity-50"
        >
          {saving ? 'Adding Member...' : 'Add Member'}
        </button>
      </div>
    </div>
  )

  const formContent = (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="mx-auto h-12 w-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-3">
          <UserPlus className="h-6 w-6 text-white" />
        </div>
        <h2 className="text-xl font-semibold text-gray-900">Add Team Member</h2>
        <p className="text-sm text-gray-600 mt-1">Add individual members or create/assign teams to your project</p>
      </div>

      {/* Mode Selection */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-medium text-gray-900">Add Type</h3>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setMode('individual')}
            className={`p-3 rounded-lg border-2 transition-colors ${
              mode === 'individual'
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <div className="text-left">
                <div className="font-medium">Individual Member</div>
                <div className="text-xs text-gray-500">Add single member</div>
              </div>
            </div>
          </button>
          <button
            onClick={() => setMode('team')}
            className={`p-3 rounded-lg border-2 transition-colors ${
              mode === 'team'
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <div className="text-left">
                <div className="font-medium">Team</div>
                <div className="text-xs text-gray-500">Create or assign team</div>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Individual Member Mode */}
      {mode === 'individual' && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Team Member <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.userId ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Search by name, email, or role..."
              />
              {loadingOptions && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent"></div>
                </div>
              )}
            </div>
            {errors.userId && <p className="text-red-500 text-xs mt-1">{errors.userId}</p>}
          </div>

          {/* Filter Tabs */}
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
            {[
              { id: 'all', label: 'All', count: candidates.length },
              { id: 'available', label: 'Available', count: candidates.filter(c => c.availability === 'Free').length },
              { id: 'busy', label: 'Busy', count: candidates.filter(c => c.availability !== 'Free').length }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilterTab(tab.id as any)}
                className={`flex-1 px-2 py-1 text-xs font-medium rounded-md transition-colors ${
                  filterTab === tab.id
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>

          {/* Candidates List */}
          <div className="max-h-48 overflow-y-auto space-y-1 border border-gray-200 rounded-lg">
            {filteredCandidates.length === 0 ? (
              <div className="text-center py-6">
                <Users className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No members found</p>
              </div>
            ) : (
              filteredCandidates.map(candidate => (
                <div
                  key={candidate._id}
                  className={`p-3 border-b border-gray-100 last:border-b-0 transition-colors cursor-pointer ${
                    selectedCandidate?._id === candidate._id
                      ? 'bg-blue-50 border-blue-200'
                      : 'hover:bg-gray-50'
                  }`}
                  onClick={() => handleCandidateSelect(candidate)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="h-8 w-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                        {(candidate.firstName?.[0] || candidate.email?.[0] || 'U').toUpperCase()}
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-gray-900">
                          {candidate.firstName} {candidate.lastName}
                        </h3>
                        <p className="text-xs text-gray-500">{candidate.jobRole || 'Contributor'}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getAvailabilityColor(candidate.availability)}`}>
                        {getAvailabilityIcon(candidate.availability)}
                        <span className="ml-1">{candidate.availability}</span>
                      </span>
                      {selectedCandidate?._id === candidate._id && (
                        <CheckCircle2 className="h-4 w-4 text-blue-600" />
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Member Details */}
          {selectedCandidate && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-blue-900">Member Details</h3>
                <button
                  onClick={() => {
                    setSelectedCandidate(null)
                    setUserId('')
                    setShowConflictResolution(false)
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Role <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.role ? 'border-red-300' : 'border-gray-300'
                    }`}
                  >
                    {roleDefinitions.map(roleDef => (
                      <option key={roleDef.id} value={roleDef.id}>
                        {roleDef.label}
                      </option>
                    ))}
                  </select>
                  {errors.role && <p className="text-red-500 text-xs mt-1">{errors.role}</p>}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Member Weight (1-10)</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={memberWeight}
                    onChange={(e) => setMemberWeight(e.target.value ? Number(e.target.value) : '')}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.memberWeight ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="5"
                  />
                  {errors.memberWeight && <p className="text-red-500 text-xs mt-1">{errors.memberWeight}</p>}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Hourly Rate ($)</label>
                  <input
                    type="number"
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(e.target.value ? Number(e.target.value) : '')}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.hourlyRate ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="50"
                  />
                  {errors.hourlyRate && <p className="text-red-500 text-xs mt-1">{errors.hourlyRate}</p>}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Max Hours/Week</label>
                  <input
                    type="number"
                    value={maxHoursPerWeek}
                    onChange={(e) => setMaxHoursPerWeek(e.target.value ? Number(e.target.value) : '')}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.maxHoursPerWeek ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="40"
                  />
                  {errors.maxHoursPerWeek && <p className="text-red-500 text-xs mt-1">{errors.maxHoursPerWeek}</p>}
                </div>
              </div>
            </div>
          )}

          {/* Conflict Resolution */}
          {showConflictResolution && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
                <div className="flex-1">
                  <h3 className="font-medium text-red-900 mb-2">Project Conflict Detected</h3>
                  <p className="text-sm text-red-700 mb-3">
                    This member is already assigned to {userAssignments.length} project(s). 
                    You can transfer them from one of their current projects to this one.
                  </p>
                  
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">Transfer from project:</label>
                    <select
                      value={transferFromProjectId}
                      onChange={(e) => setTransferFromProjectId(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    >
                      <option value="">Select a project to transfer from</option>
                      {userAssignments.map(assignment => (
                        <option key={assignment.projectId} value={assignment.projectId}>
                          {assignment.projectName} • {assignment.completedTasks}/{assignment.totalTasks} tasks completed
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Team Mode */}
      {mode === 'team' && (
        <div className="space-y-4">
          {/* Team Options */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-blue-900">Team Options</h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setShowExistingTeams(false)}
                className={`p-3 rounded-lg border-2 transition-colors ${
                  !showExistingTeams
                    ? 'border-blue-500 bg-blue-100 text-blue-700'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <Plus className="h-5 w-5" />
                  <div className="text-left">
                    <div className="font-medium">Create New Team</div>
                    <div className="text-xs text-gray-500">Build team from members</div>
                  </div>
                </div>
              </button>
              <button
                onClick={() => setShowExistingTeams(true)}
                className={`p-3 rounded-lg border-2 transition-colors ${
                  showExistingTeams
                    ? 'border-blue-500 bg-blue-100 text-blue-700'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <Building2 className="h-5 w-5" />
                  <div className="text-left">
                    <div className="font-medium">Assign Existing Team</div>
                    <div className="text-xs text-gray-500">Use pre-built team</div>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Create New Team */}
          {!showExistingTeams && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Team Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter team name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select Team Members <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Search members to add to team..."
                  />
                </div>
                
                {/* Filter Tabs */}
                <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mt-2">
                  {[
                    { id: 'all', label: 'All', count: candidates.length },
                    { id: 'available', label: 'Available', count: candidates.filter(c => c.availability === 'Free').length },
                    { id: 'busy', label: 'Busy', count: candidates.filter(c => c.availability !== 'Free').length }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setFilterTab(tab.id as any)}
                      className={`flex-1 px-2 py-1 text-xs font-medium rounded-md transition-colors ${
                        filterTab === tab.id
                          ? 'bg-white text-blue-600 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      {tab.label} ({tab.count})
                    </button>
                  ))}
                </div>

                {/* Members List */}
                <div className="max-h-48 overflow-y-auto space-y-1 border border-gray-200 rounded-lg mt-2">
                  {filteredCandidates.map(candidate => (
                    <div
                      key={candidate._id}
                      className={`p-3 border-b border-gray-100 last:border-b-0 transition-colors cursor-pointer ${
                        selectedMembers.includes(candidate._id)
                          ? 'bg-blue-50 border-blue-200'
                          : 'hover:bg-gray-50'
                      }`}
                      onClick={() => toggleTeamMember(candidate._id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="h-8 w-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                            {(candidate.firstName?.[0] || candidate.email?.[0] || 'U').toUpperCase()}
                          </div>
                          <div>
                            <h3 className="text-sm font-medium text-gray-900">
                              {candidate.firstName} {candidate.lastName}
                            </h3>
                            <p className="text-xs text-gray-500">{candidate.jobRole || 'Contributor'}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getAvailabilityColor(candidate.availability)}`}>
                            {getAvailabilityIcon(candidate.availability)}
                            <span className="ml-1">{candidate.availability}</span>
                          </span>
                          {selectedMembers.includes(candidate._id) && (
                            <CheckCircle2 className="h-4 w-4 text-blue-600" />
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Team Leader Selection */}
              {selectedMembers.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Select Team Leader <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={teamLeaderId}
                    onChange={(e) => setTeamLeaderId(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select team leader</option>
                    {selectedMembers.map(userId => {
                      const user = candidates.find(c => c._id === userId)
                      return user ? (
                        <option key={userId} value={userId}>
                          {user.firstName} {user.lastName} - {user.jobRole || 'Contributor'}
                        </option>
                      ) : null
                    })}
                  </select>
                </div>
              )}
            </div>
          )}

          {/* Assign Existing Team */}
          {showExistingTeams && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select Existing Team <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedExistingTeam}
                  onChange={(e) => setSelectedExistingTeam(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select a team to assign</option>
                  {existingTeams.map(team => (
                    <option key={team._id} value={team._id}>
                      {team.name} ({team.members?.length || 0} members)
                    </option>
                  ))}
                </select>
              </div>

              {/* Team Details */}
              {selectedExistingTeam && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  {(() => {
                    const team = existingTeams.find(t => t._id === selectedExistingTeam)
                    return team ? (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">{team.name}</h4>
                        <div className="text-sm text-gray-600">
                          <p>Members: {team.members?.length || 0}</p>
                          {team.description && <p>Description: {team.description}</p>}
                        </div>
                      </div>
                    ) : null
                  })()}
                </div>
              )}
            </div>
          )}

          {/* Team Weight */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Team Weight (1-10)</label>
            <input
              type="number"
              min="1"
              max="10"
              value={memberWeight}
              onChange={(e) => setMemberWeight(e.target.value ? Number(e.target.value) : '')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="5"
            />
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-blue-500"
        >
          Cancel
        </button>
        
        {mode === 'individual' && selectedCandidate && (
          <button
            onClick={() => setShowPreview(true)}
            disabled={!userId || !role}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            <Eye className="h-4 w-4 inline mr-1" />
            Preview Member
          </button>
        )}

        {mode === 'team' && !showExistingTeams && (
          <button
            onClick={createTeam}
            disabled={saving || !newTeamName || !teamLeaderId || selectedMembers.length === 0}
            className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 focus:ring-2 focus:ring-green-500 disabled:opacity-50"
          >
            {saving ? 'Creating Team...' : 'Create & Assign Team'}
          </button>
        )}

        {mode === 'team' && showExistingTeams && (
          <button
            onClick={assignExistingTeam}
            disabled={saving || !selectedExistingTeam}
            className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 focus:ring-2 focus:ring-green-500 disabled:opacity-50"
          >
            {saving ? 'Assigning Team...' : 'Assign Team'}
          </button>
        )}
      </div>
    </div>
  )

  const content = showPreview ? previewContent : formContent

  if (variant === 'panel') {
    return (
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Add Team Member</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {content}
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-4xl bg-white rounded-xl shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h3 className="text-lg font-semibold text-gray-900">Add Team Member</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6">{content}</div>
      </div>
    </div>
  )
}

export default AddMemberModal