import React, { useState, useEffect } from 'react'
import { useAuth } from '../../state/AuthContext'
import { api } from '../../services/api'
import { 
  FolderOpen, 
  Users, 
  Calendar,
  Clock, 
  Target, 
  AlertCircle, 
  Plus, 
  Search, 
  Filter, 
  MoreVertical,
  Loader2
} from 'lucide-react'

interface Project {
  _id: string
  name: string
  description: string
  userRole: 'Team Leader' | 'Team Member'
  status: string
  progress: number
  totalTasks: number
  completedTasks: number
  overdueTasks: number
  startDate?: string
  endDate?: string
  isOverdue?: boolean
}

export default function ContributorProjects() {
  const { user } = useAuth()
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterRole, setFilterRole] = useState<'All' | 'Team Leader' | 'Team Member'>('All')
  const [filterStatus, setFilterStatus] = useState<'All' | 'Active' | 'On Hold' | 'Completed'>('All')

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await api.get('/contributor/projects')
      setProjects(response.data.data || [])
    } catch (err: any) {
      console.error('Error fetching projects:', err)
      setError(err.response?.data?.message || 'Failed to load projects')
    } finally {
      setLoading(false)
    }
  }

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (project.description && project.description.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesRole = filterRole === 'All' || project.userRole === filterRole
    const matchesStatus = filterStatus === 'All' || project.status === filterStatus
    
    return matchesSearch && matchesRole && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'status-active'
      case 'On Hold': return 'status-on-hold'
      case 'Completed': return 'status-completed'
      default: return 'status-active'
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'Team Leader': return 'role-team-leader'
      case 'Team Member': return 'role-team-member'
      default: return 'role-team-member'
    }
  }

  return (
    <div className="contributor-projects">
      <div className="contributor-projects-header">
        <div className="contributor-page-title">
          <h1>My Projects</h1>
          <p>Manage your assigned projects and track progress</p>
        </div>
        
        <div className="contributor-projects-actions">
          <button className="contributor-btn contributor-btn-primary">
            <Plus className="w-4 h-4" />
            New Project
          </button>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="contributor-loading">
          <Loader2 className="w-8 h-8 animate-spin" />
          <p>Loading projects...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="contributor-error">
          <AlertCircle className="w-8 h-8 text-red-500" />
          <p className="text-red-600">{error}</p>
          <button 
            onClick={fetchProjects}
            className="contributor-btn contributor-btn-primary"
          >
            Retry
          </button>
        </div>
      )}

      {/* Content - only show when not loading and no error */}
      {!loading && !error && (
        <>
          <div className="contributor-projects-filters">
        <div className="contributor-search-box">
          <Search className="contributor-search-icon" />
          <input
            type="text"
            placeholder="Search projects..."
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
            <option value="Team Leader">Team Leader</option>
            <option value="Team Member">Team Member</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="contributor-filter-select"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="On Hold">On Hold</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="contributor-projects-grid">
        {filteredProjects.map((project) => (
          <div key={project._id} className="contributor-project-card">
            <div className="contributor-project-card-header">
              <div className="contributor-project-info">
                <h3 className="contributor-project-name">{project.name}</h3>
                <p className="contributor-project-description">{project.description || 'No description available'}</p>
              </div>
              <button className="contributor-project-menu">
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>

            <div className="contributor-project-meta">
              <div className="contributor-project-badges">
                <span className={`contributor-project-role ${getRoleColor(project.userRole)}`}>
                  {project.userRole}
                </span>
                <span className={`contributor-project-status ${getStatusColor(project.status)}`}>
                  {project.status}
                </span>
              </div>

              <div className="contributor-project-stats">
                <div className="contributor-project-stat">
                  <Target className="w-4 h-4" />
                  <span>{project.totalTasks || 0} total tasks</span>
                </div>
                <div className="contributor-project-stat">
                  <Target className="w-4 h-4" />
                  <span>{project.completedTasks || 0} completed</span>
                </div>
                <div className="contributor-project-stat">
                  <AlertCircle className="w-4 h-4" />
                  <span>{project.overdueTasks || 0} overdue</span>
                </div>
              </div>
            </div>

            <div className="contributor-project-progress">
              <div className="contributor-progress-header">
                <span className="contributor-progress-label">Progress</span>
                <span className="contributor-progress-percentage">{project.progress || 0}%</span>
              </div>
              <div className="contributor-progress-bar">
                <div 
                  className="contributor-progress-fill" 
                  style={{ width: `${project.progress || 0}%` }}
                ></div>
              </div>
            </div>

            <div className="contributor-project-dates">
              {project.startDate && (
                <div className="contributor-project-date">
                  <Calendar className="w-4 h-4" />
                  <span>Start: {new Date(project.startDate).toLocaleDateString()}</span>
                </div>
              )}
              {project.endDate && (
                <div className="contributor-project-date">
                  <Calendar className="w-4 h-4" />
                  <span>End: {new Date(project.endDate).toLocaleDateString()}</span>
                </div>
              )}
            </div>

            <div className="contributor-project-actions">
              <button className="contributor-btn contributor-btn-secondary">
                View Details
              </button>
              <button className="contributor-btn contributor-btn-primary">
                {project.userRole === 'Team Leader' ? 'Manage Tasks' : 'View Tasks'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredProjects.length === 0 && !loading && !error && (
        <div className="contributor-empty-state">
          <FolderOpen className="w-12 h-12" />
          <h3>No projects found</h3>
          <p>No projects match your current filters</p>
        </div>
      )}
        </>
      )}
    </div>
  )
}
