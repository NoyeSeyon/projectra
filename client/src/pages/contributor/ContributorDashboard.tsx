import React, { useState, useEffect } from 'react'
import { useAuth } from '../../state/AuthContext'
import { api } from '../../services/api'
import { 
  FolderOpen, 
  CheckSquare, 
  Clock, 
  Target,
  TrendingUp,
  Users,
  Calendar,
  AlertCircle,
  Loader2
} from 'lucide-react'

export default function ContributorDashboard() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [dashboardData, setDashboardData] = useState<any>(null)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await api.get('/contributor/dashboard')
      setDashboardData(response.data.data)
    } catch (err: any) {
      console.error('Error fetching dashboard data:', err)
      setError(err.response?.data?.message || 'Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="contributor-dashboard">
        <div className="contributor-loading">
          <Loader2 className="w-8 h-8 animate-spin" />
          <p>Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="contributor-dashboard">
        <div className="contributor-error">
          <AlertCircle className="w-8 h-8 text-red-500" />
          <p className="text-red-600">{error}</p>
          <button 
            onClick={fetchDashboardData}
            className="contributor-btn contributor-btn-primary"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (!dashboardData) {
    return (
      <div className="contributor-dashboard">
        <div className="contributor-error">
          <AlertCircle className="w-8 h-8 text-yellow-500" />
          <p>No dashboard data available</p>
        </div>
      </div>
    )
  }

  const { stats, recentProjects, recentTasks, upcomingDeadlines } = dashboardData

  return (
    <div className="contributor-dashboard">
      <div className="contributor-dashboard-header">
        <h1 className="contributor-dashboard-title">
          Welcome back, {user?.firstName || user?.name || 'Contributor'}!
        </h1>
        <p className="contributor-dashboard-subtitle">
          Here's an overview of your work across all projects
        </p>
      </div>

      {/* Stats Cards */}
      <div className="contributor-stats-grid">
        <div className="contributor-stat-card">
          <div className="contributor-stat-icon projects">
            <FolderOpen className="w-6 h-6" />
          </div>
          <div className="contributor-stat-content">
            <div className="contributor-stat-number">{stats.totalProjects || 0}</div>
            <div className="contributor-stat-label">Active Projects</div>
          </div>
        </div>

        <div className="contributor-stat-card">
          <div className="contributor-stat-icon tasks">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div className="contributor-stat-content">
            <div className="contributor-stat-number">{stats.totalTasks || 0}</div>
            <div className="contributor-stat-label">Active Tasks</div>
          </div>
        </div>

        <div className="contributor-stat-card">
          <div className="contributor-stat-icon completed">
            <Target className="w-6 h-6" />
          </div>
          <div className="contributor-stat-content">
            <div className="contributor-stat-number">{stats.completedTasks || 0}</div>
            <div className="contributor-stat-label">Completed Tasks</div>
          </div>
        </div>

        <div className="contributor-stat-card">
          <div className="contributor-stat-icon hours">
            <Clock className="w-6 h-6" />
          </div>
          <div className="contributor-stat-content">
            <div className="contributor-stat-number">{stats.hoursLogged || 0}</div>
            <div className="contributor-stat-label">Hours This Week</div>
          </div>
        </div>

        <div className="contributor-stat-card">
          <div className="contributor-stat-icon kpi">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div className="contributor-stat-content">
            <div className="contributor-stat-number">{stats.completionRate || 0}%</div>
            <div className="contributor-stat-label">Completion Rate</div>
          </div>
        </div>

        <div className="contributor-stat-card">
          <div className="contributor-stat-icon team">
            <Users className="w-6 h-6" />
          </div>
          <div className="contributor-stat-content">
            <div className="contributor-stat-number">{stats.overdueTasks || 0}</div>
            <div className="contributor-stat-label">Overdue Tasks</div>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {((stats.overdueTasks && stats.overdueTasks > 0) || (upcomingDeadlines && upcomingDeadlines.length > 0)) && (
        <div className="contributor-alerts">
          {stats.overdueTasks && stats.overdueTasks > 0 && (
            <div className="contributor-alert alert-danger">
              <AlertCircle className="w-5 h-5" />
              <span>{stats.overdueTasks} task(s) overdue</span>
            </div>
          )}
          {upcomingDeadlines && upcomingDeadlines.length > 0 && (
            <div className="contributor-alert alert-warning">
              <Calendar className="w-5 h-5" />
              <span>{upcomingDeadlines.length} deadline(s) approaching</span>
            </div>
          )}
        </div>
      )}

      {/* Content Grid */}
      <div className="contributor-dashboard-grid">
        {/* Recent Projects */}
        <div className="contributor-dashboard-card">
          <div className="contributor-card-header">
            <h2 className="contributor-card-title">Recent Projects</h2>
            <a href="/contributor/projects" className="contributor-card-link">View All</a>
          </div>
          <div className="contributor-card-content">
            {recentProjects && recentProjects.length > 0 ? (
              recentProjects.map((project: any) => (
                <div key={project._id || project.id} className="contributor-project-item">
                  <div className="contributor-project-info">
                    <h3 className="contributor-project-name">{project.name}</h3>
                    <span className={`contributor-project-role ${project.userRole?.toLowerCase().replace(' ', '-') || 'team-member'}`}>
                      {project.userRole || 'Team Member'}
                    </span>
                  </div>
                  <div className="contributor-project-progress">
                    <div className="contributor-progress-bar">
                      <div 
                        className="contributor-progress-fill" 
                        style={{ width: `${project.progress || 0}%` }}
                      ></div>
                    </div>
                    <span className="contributor-progress-text">{project.progress || 0}%</span>
                  </div>
                  <span className={`contributor-project-status ${project.status?.toLowerCase().replace(' ', '-') || 'in-progress'}`}>
                    {project.status || 'In Progress'}
                  </span>
                </div>
              ))
            ) : (
              <div className="contributor-empty-state">
                <p>No projects assigned yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Tasks */}
        <div className="contributor-dashboard-card">
          <div className="contributor-card-header">
            <h2 className="contributor-card-title">Recent Tasks</h2>
            <a href="/contributor/tasks" className="contributor-card-link">View All</a>
          </div>
          <div className="contributor-card-content">
            {recentTasks && recentTasks.length > 0 ? (
              recentTasks.map((task: any) => (
                <div key={task._id || task.id} className="contributor-task-item">
                  <div className="contributor-task-info">
                    <h3 className="contributor-task-title">{task.title}</h3>
                    <span className="contributor-task-project">{task.projectName || 'Unknown Project'}</span>
                  </div>
                  <div className="contributor-task-meta">
                    <span className="contributor-task-due">
                      Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}
                    </span>
                    <span className={`contributor-task-status ${task.status?.toLowerCase().replace(' ', '-') || 'to-do'}`}>
                      {task.status || 'To Do'}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="contributor-empty-state">
                <p>No tasks assigned yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
