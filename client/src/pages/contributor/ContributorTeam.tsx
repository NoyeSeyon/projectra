import React, { useState, useEffect } from 'react'
import { useAuth } from '../../state/AuthContext'
import { api } from '../../services/api'
import { 
  Users, 
  UserPlus,
  Mail,
  Phone,
  MessageSquare,
  Calendar,
  MapPin,
  Briefcase,
  Award,
  Clock,
  CheckCircle,
  Loader2,
  AlertCircle
} from 'lucide-react'

interface TeamMember {
  id: string
  name: string
  email: string
  role: 'Team Leader' | 'Team Member'
  jobRole: string
  project: string
  avatar?: string
  status: 'active' | 'away' | 'busy'
  lastActive: string
  tasksCompleted: number
  tasksInProgress: number
  joinDate: string
  skills: string[]
  phone?: string
  location?: string
}

export default function ContributorTeam() {
  const { user } = useAuth()
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterRole, setFilterRole] = useState<'All' | 'Team Leader' | 'Team Member'>('All')
  const [filterProject, setFilterProject] = useState<string>('All')
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null)

  useEffect(() => {
    fetchTeamMembers()
  }, [])

  const fetchTeamMembers = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await api.get('/contributor/team')
      setTeamMembers(response.data.data || [])
    } catch (err: any) {
      console.error('Error fetching team members:', err)
      setError(err.response?.data?.message || 'Failed to load team members')
    } finally {
      setLoading(false)
    }
  }

  const filteredMembers = teamMembers.filter(member => {
    const matchesSearch = member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         member.jobRole.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRole = filterRole === 'All' || member.role === filterRole
    const matchesProject = filterProject === 'All' || member.project === filterProject
    
    return matchesSearch && matchesRole && matchesProject
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'status-active'
      case 'away': return 'status-away'
      case 'busy': return 'status-busy'
      default: return 'status-away'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-4 h-4" />
      case 'away': return <Clock className="w-4 h-4" />
      case 'busy': return <Award className="w-4 h-4" />
      default: return <Clock className="w-4 h-4" />
    }
  }

  const getUniqueProjects = () => {
    const projects = teamMembers.map(member => member.project)
    return [...new Set(projects)]
  }

  if (loading) {
    return (
      <div className="contributor-team">
        <div className="contributor-loading">
          <Loader2 className="w-8 h-8 animate-spin" />
          <p>Loading team members...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="contributor-team">
        <div className="contributor-error">
          <AlertCircle className="w-8 h-8 text-red-500" />
          <p className="text-red-600">{error}</p>
          <button 
            onClick={fetchTeamMembers}
            className="contributor-btn contributor-btn-primary"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="contributor-team">
      <div className="contributor-team-header">
        <div className="contributor-page-title">
          <h1>Team Members</h1>
          <p>Connect with your team members and view their profiles</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="contributor-team-filters">
        <div className="contributor-search-box">
          <input
            type="text"
            placeholder="Search team members..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="contributor-search-input"
          />
        </div>

        <div className="contributor-filter-group">
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value as any)}
            className="contributor-filter-select"
          >
            <option value="All">All Roles</option>
            <option value="Team Leader">Team Leaders</option>
            <option value="Team Member">Team Members</option>
          </select>

          <select
            value={filterProject}
            onChange={(e) => setFilterProject(e.target.value)}
            className="contributor-filter-select"
          >
            <option value="All">All Projects</option>
            {getUniqueProjects().map(project => (
              <option key={project} value={project}>{project}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Team Members Grid */}
      <div className="contributor-team-grid">
        {filteredMembers.map(member => (
          <div key={member.id} className="contributor-team-card">
            <div className="contributor-team-card-header">
              <div className="contributor-member-avatar">
                {member.avatar ? (
                  <img src={member.avatar} alt={member.name} />
                ) : (
                  <div className="contributor-avatar-placeholder">
                    {member.name.split(' ').map(n => n[0]).join('')}
                  </div>
                )}
              </div>
              
              <div className="contributor-member-status">
                <span className={`contributor-status-indicator ${getStatusColor(member.status)}`}>
                  {getStatusIcon(member.status)}
                </span>
                <span className="contributor-status-text">{member.status}</span>
              </div>
            </div>

            <div className="contributor-member-info">
              <h3 className="contributor-member-name">{member.name}</h3>
              <p className="contributor-member-job">{member.jobRole}</p>
              <p className="contributor-member-project">{member.project}</p>
              
              <div className="contributor-member-badges">
                <span className={`contributor-role-badge ${member.role.toLowerCase().replace(' ', '-')}`}>
                  {member.role}
                </span>
              </div>
            </div>

            <div className="contributor-member-stats">
              <div className="contributor-stat-item">
                <CheckCircle className="w-4 h-4" />
                <span>{member.tasksCompleted} completed</span>
              </div>
              <div className="contributor-stat-item">
                <Clock className="w-4 h-4" />
                <span>{member.tasksInProgress} in progress</span>
              </div>
            </div>

            <div className="contributor-member-skills">
              <h4>Skills</h4>
              <div className="contributor-skills-list">
                {member.skills.slice(0, 3).map(skill => (
                  <span key={skill} className="contributor-skill-tag">{skill}</span>
                ))}
                {member.skills.length > 3 && (
                  <span className="contributor-skill-more">+{member.skills.length - 3}</span>
                )}
              </div>
            </div>

            <div className="contributor-member-actions">
              <button 
                className="contributor-btn contributor-btn-secondary"
                onClick={() => setSelectedMember(member)}
              >
                <MessageSquare className="w-4 h-4" />
                Message
              </button>
              <button className="contributor-btn contributor-btn-primary">
                <Mail className="w-4 h-4" />
                Email
              </button>
            </div>

            <div className="contributor-member-meta">
              <span className="contributor-last-active">Last active: {member.lastActive}</span>
            </div>
          </div>
        ))}
      </div>

      {filteredMembers.length === 0 && (
        <div className="contributor-empty-state">
          <Users className="w-12 h-12" />
          <h3>No team members found</h3>
          <p>No team members match your current filters</p>
        </div>
      )}

      {/* Member Detail Modal */}
      {selectedMember && (
        <div className="contributor-modal-overlay">
          <div className="contributor-modal contributor-member-modal">
            <div className="contributor-modal-header">
              <h3>{selectedMember.name}</h3>
              <button 
                className="contributor-modal-close"
                onClick={() => setSelectedMember(null)}
              >
                ×
              </button>
            </div>

            <div className="contributor-modal-content">
              <div className="contributor-member-detail">
                <div className="contributor-member-detail-avatar">
                  {selectedMember.avatar ? (
                    <img src={selectedMember.avatar} alt={selectedMember.name} />
                  ) : (
                    <div className="contributor-avatar-placeholder-large">
                      {selectedMember.name.split(' ').map(n => n[0]).join('')}
                    </div>
                  )}
                </div>

                <div className="contributor-member-detail-info">
                  <h4>{selectedMember.name}</h4>
                  <p>{selectedMember.jobRole}</p>
                  <p>{selectedMember.project}</p>
                  
                  <div className="contributor-member-detail-contact">
                    <div className="contributor-contact-item">
                      <Mail className="w-4 h-4" />
                      <span>{selectedMember.email}</span>
                    </div>
                    {selectedMember.phone && (
                      <div className="contributor-contact-item">
                        <Phone className="w-4 h-4" />
                        <span>{selectedMember.phone}</span>
                      </div>
                    )}
                    {selectedMember.location && (
                      <div className="contributor-contact-item">
                        <MapPin className="w-4 h-4" />
                        <span>{selectedMember.location}</span>
                      </div>
                    )}
                    <div className="contributor-contact-item">
                      <Calendar className="w-4 h-4" />
                      <span>Joined: {new Date(selectedMember.joinDate).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="contributor-member-detail-skills">
                    <h5>Skills</h5>
                    <div className="contributor-skills-list">
                      {selectedMember.skills.map(skill => (
                        <span key={skill} className="contributor-skill-tag">{skill}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="contributor-modal-footer">
              <button 
                className="contributor-btn contributor-btn-secondary"
                onClick={() => setSelectedMember(null)}
              >
                Close
              </button>
              <button className="contributor-btn contributor-btn-primary">
                <MessageSquare className="w-4 h-4" />
                Send Message
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
