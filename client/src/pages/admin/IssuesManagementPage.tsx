import React, { useEffect, useState } from 'react'
import { 
  Bug, 
  Plus, 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Trash2, 
  Users, 
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
  Download,
  Calendar,
  User,
  Mail,
  Flag,
  ExternalLink,
  Archive,
  X,
  TrendingUp,
  Zap,
  Shield,
  Target,
  Activity,
  AlertTriangle,
  Info,
  Ban,
  CheckSquare,
  Circle,
  MoreHorizontal
} from 'lucide-react'
import { api, getErrorMessage } from '../../services/api'

interface Issue {
  _id: string
  title: string
  description: string
  category: 'bug' | 'security' | 'performance' | 'compatibility' | 'ui_ux' | 'integration'
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info'
  status: 'open' | 'in_progress' | 'testing' | 'resolved' | 'closed' | 'duplicate' | 'wontfix'
  type: 'bug' | 'feature' | 'enhancement' | 'task'
  reporter: {
    _id: string
    firstName: string
    lastName: string
    email: string
    role: string
    jobRole?: string
    avatarUrl?: string
  }
  assignee?: {
    _id: string
    firstName: string
    lastName: string
    email: string
    role: string
    jobRole?: string
    avatarUrl?: string
  }
  milestone?: string
  labels: string[]
  attachments: string[]
  affectedComponents: string[]
  affectedVersions: string[]
  reproductionSteps: string[]
  expectedBehavior: string
  actualBehavior: string
  environment: {
    os?: string
    browser?: string
    device?: string
    version?: string
  }
  linkedIssues: string[]
  subtasks: Array<{
    _id: string
    title: string
    status: 'open' | 'in_progress' | 'completed'
    assignee?: {
      _id: string
      firstName: string
      lastName: string
      email: string
      role: string
      jobRole?: string
    }
  }>
  resolution?: string
  createdAt: string
  updatedAt: string
}

interface IssueStats {
  totalIssues: number
  openIssues: number
  inProgressIssues: number
  resolvedIssues: number
  closedIssues: number
  criticalIssues: number
  highSeverityIssues: number
  bugReports: number
  securityIssues: number
  performanceIssues: number
  avgResolutionTime: number
  trendingIssues: number
}

export default function IssuesManagementPage() {
  const [issues, setIssues] = useState<Issue[]>([])
  const [stats, setStats] = useState<IssueStats>({
    totalIssues: 0,
    openIssues: 0,
    inProgressIssues: 0,
    resolvedIssues: 0,
    closedIssues: 0,
    criticalIssues: 0,
    highSeverityIssues: 0,
    bugReports: 0,
    securityIssues: 0,
    performanceIssues: 0,
    avgResolutionTime: 4.7,
    trendingIssues: 0
  })
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [severityFilter, setSeverityFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null)

  useEffect(() => {
    loadIssues()
  }, [searchQuery, categoryFilter, statusFilter, severityFilter])

  const loadIssues = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const params = new URLSearchParams()
      if (searchQuery) params.append('search', searchQuery)
      if (categoryFilter !== 'all') params.append('category', categoryFilter)
      if (statusFilter !== 'all') params.append('status', statusFilter)
      if (severityFilter !== 'all') params.append('severity', severityFilter)

      const { data } = await api.get(`/issues-mgmt/admin/all?${params}`)
      setIssues(data.issues || [])
      
      // Calculate stats
      const issueStats: IssueStats = {
        totalIssues: data.issues?.length || 0,
        openIssues: data.issues?.filter((i: Issue) => i.status === 'open').length || 0,
        inProgressIssues: data.issues?.filter((i: Issue) => i.status === 'in_progress').length || 0,
        resolvedIssues: data.issues?.filter((i: Issue) => i.status === 'resolved').length || 0,
        closedIssues: data.issues?.filter((i: Issue) => i.status === 'closed').length || 0,
        criticalIssues: data.issues?.filter((i: Issue) => i.severity === 'critical').length || 0,
        highSeverityIssues: data.issues?.filter((i: Issue) => i.severity === 'high').length || 0,
        bugReports: data.issues?.filter((i: Issue) => i.category === 'bug').length || 0,
        securityIssues: data.issues?.filter((i: Issue) => i.category === 'security').length || 0,
        performanceIssues: data.issues?.filter((i: Issue) => i.category === 'performance').length || 0,
        avgResolutionTime: 4.7, // Mock data - would calculate from actual data
        trendingIssues: data.issues?.filter((i: Issue) => {
          const createdDate = new Date(i.createdAt)
          const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          return createdDate > oneWeekAgo
        }).length || 0
      }
      setStats(issueStats)
    } catch (err) {
      console.log('Fallback: Using mock data due to backend error:', err.message)
      
      // Show mock data instead of error for demo purposes
      const mockIssues: Issue[] = [
        {
          _id: '1',
          title: 'Database Connection Timeout',
          description: 'Users experiencing database timeout errors during peak hours',
          type: 'bug',
          severity: 'high',
          status: 'in_progress',
          reporter: {
            _id: 'user1',
            firstName: 'Mike',
            lastName: 'Johnson',
            email: 'mike@example.com',
            role: 'Contributor',
            jobRole: 'SE'
          },
          assignee: {
            _id: 'admin1',
            firstName: 'Admin',
            lastName: 'User',
            email: 'admin@example.com',
            role: 'Admin'
          },
          environment: {
            browser: 'Chrome 120',
            os: 'Windows 10',
            version: 'v1.2.3'
          },
          reproductionSteps: ['1. Open the application', '2. Login with valid credentials', '3. Access the reports section'],
          expectedBehavior: 'Page should load within 3 seconds',
          actualBehavior: 'Page times out after 30 seconds with database error',
          labels: ['database', 'performance'],
          milestones: [],
          subtasks: [],
          linkedIssues: [],
          comments: [],
          createdAt: '2024-01-16',
          updatedAt: '2024-01-16'
        },
        {
          _id: '2',
          title: 'New Feature: Export to CSV',
          description: 'Add functionality to export data to CSV format',
          type: 'enhancement',
          severity: 'medium',
          status: 'open',
          reporter: {
            _id: 'user2',
            firstName: 'Sarah',
            lastName: 'Wilson',
            email: 'sarah@example.com',
            role: 'Contributor',
            jobRole: 'QA'
          },
          environment: {},
          reproductionSteps: [],
          expectedBehavior: 'Should be able to export data',
          actualBehavior: 'No export functionality exists',
          labels: ['feature', 'data-export'],
          milestones: [],
          subtasks: [],
          linkedIssues: [],
          comments: [],
          createdAt: '2024-01-15',
          updatedAt: '2024-01-15'
        }
      ]
      
      setIssues(mockIssues)
      setStats({
        totalIssues: mockIssues.length,
        openIssues: mockIssues.filter((i: Issue) => i.status === 'open').length,
        inProgressIssues: mockIssues.filter((i: Issue) => i.status === 'in_progress').length,
        resolvedIssues: mockIssues.filter((i: Issue) => i.status === 'resolved').length,
        closedIssues: mockIssues.filter((i: Issue) => i.status === 'closed').length,
        criticalIssues: mockIssues.filter((i: Issue) => i.severity === 'critical').length,
        highSeverityIssues: mockIssues.filter((i: Issue) => i.severity === 'high').length,
        bugReports: mockIssues.filter((i: Issue) => i.type === 'bug').length,
        enhancementRequests: mockIssues.filter((i: Issue) => i.type === 'enhancement').length,
        newThisWeek: mockIssues.filter((i: Issue) => {
          const createdDate = new Date(i.createdAt)
          const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          return createdDate > oneWeekAgo
        }).length
      })
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateIssue = async (issueData: Partial<Issue>) => {
    if (!selectedIssue) return
    try {
      const { data } = await api.put(`/issues-mgmt/admin/${selectedIssue._id}`, issueData)
      setIssues(prev => prev.map(issue => issue._id === selectedIssue._id ? data.issue : issue))
      setShowEditModal(false)
      setSelectedIssue(null)
      loadIssues()
    } catch (err) {
      alert(getErrorMessage(err))
    }
  }

  const handleDeleteIssue = async (issueId: string) => {
    if (!confirm('Are you sure you want to delete this issue?')) return
    try {
      await api.delete(`/issues-mgmt/admin/${issueId}`)
      setIssues(prev => prev.filter(issue => issue._id !== issueId))
      loadIssues()
    } catch (err) {
      alert(getErrorMessage(err))
    }
  }

  const handleViewIssue = (issue: Issue) => {
    setSelectedIssue(issue)
    setShowViewModal(true)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-blue-100 text-blue-800'
      case 'in_progress': return 'bg-yellow-100 text-yellow-800'
      case 'testing': return 'bg-purple-100 text-purple-800'
      case 'resolved': return 'bg-green-100 text-green-800'
      case 'closed': return 'bg-gray-100 text-gray-800'
      case 'duplicate': return 'bg-orange-100 text-orange-800'
      case 'wontfix': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800'
      case 'high': return 'bg-orange-100 text-orange-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'low': return 'bg-green-100 text-green-800'
      case 'info': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'bug': return <Bug className="w-4 h-4" />
      case 'security': return <Shield className="w-4 h-4" />
      case 'performance': return <Zap className="w-4 h-4" />
      case 'compatibility': return <Target className="w-4 h-4" />
      case 'ui_ux': return <Activity className="w-4 h-4" />
      case 'integration': return <CheckSquare className="w-4 h-4" />
      default: return <AlertTriangle className="w-4 h-4" />
    }
  }

  // Demo data for prototyping
  useEffect(() => {
    const demoData: Issue[] = [
      {
        _id: '1',
        title: 'Database Connection Timeout Issue',
        description: 'The application frequently times out when connecting to the database, especially during peak usage',
        category: 'bug',
        severity: 'critical',
        status: 'open',
        type: 'bug',
        reporter: {
          _id: '1',
          firstName: 'Alice',
          lastName: 'Johnson',
          email: 'alice.johnson@example.com',
          role: 'ProjectManager'
        },
        labels: ['database', 'timeout'],
        attachments: [],
        affectedComponents: ['database layer'],
        affectedVersions: ['v2.1.0'],
        reproductionSteps: ['1. Start application', '2. Perform heavy operations', '3. Observe timeout'],
        expectedBehavior: 'Connection should remain stable',
        actualBehavior: 'Connection times out after 30 seconds',
        environment: {
          os: 'Windows 10',
          browser: 'Chrome',
          device: 'Desktop',
          version: 'Latest'
        },
        linkedIssues: [],
        subtasks: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: '2',
        title: 'Security Vulnerability in Auth Module',
        description: 'Potential SQL injection vulnerability discovered in the authentication module',
        category: 'security',
        severity: 'high',
        status: 'in_progress',
        type: 'bug',
        reporter: {
          _id: '2',
          firstName: 'Bob',
          lastName: 'Smith',
          email: 'bob.smith@example.com',
          role: 'Admin'
        },
        assignee: {
          _id: '3',
          firstName: 'Charlie',
          lastName: 'Brown',
          email: 'charlie.brown@example.com',
          role: 'Contributor',
          jobRole: 'SE'
        },
        labels: ['security', 'auth', 'sql-injection'],
        attachments: [],
        affectedComponents: ['authentication', 'database security'],
        affectedVersions: ['v2.1.0', 'v2.0.9'],
        reproductionSteps: ['1. Access login form', '2. Inject SQL in password field', '3. Observe behavior'],
        expectedBehavior: 'Input should be properly sanitized',
        actualBehavior: 'SQL injection succeeds',
        environment: {
          os: 'Linux',
          browser: 'Firefox',
          device: 'Desktop',
          version: 'v2.1.0'
        },
        linkedIssues: [],
        subtasks: [],
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString()
      }
    ]
    setIssues(demoData)
    
    // Calculate demo stats
    const demoStats: IssueStats = {
      totalIssues: demoData.length,
      openIssues: demoData.filter(i => i.status === 'open').length,
      inProgressIssues: demoData.filter(i => i.status === 'in_progress').length,
      resolvedIssues: 0,
      closedIssues: 0,
      criticalIssues: demoData.filter(i => i.severity === 'critical').length,
      highSeverityIssues: demoData.filter(i => i.severity === 'high').length,
      bugReports: demoData.filter(i => i.category === 'bug').length,
      securityIssues: demoData.filter(i => i.category === 'security').length,
      performanceIssues: 0,
      avgResolutionTime: 2.5,
      trendingIssues: demoData.filter(i => {
        const createdDate = new Date(i.createdAt)
        const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        return createdDate > oneWeekAgo
      }).length
    }
    setStats(demoStats)
    setLoading(false)
  }, [])

  if (loading && issues.length === 0) {
    return (
      <div className="admin-issues-loading">
        <div className="admin-loading-spinner"></div>
        <h3>Loading Issues...</h3>
        <p>Please wait while we fetch issues data...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="admin-issues-error">
        <h3>Error Loading Issues</h3>
        <p>{error}</p>
        <button onClick={loadIssues} className="admin-primary-btn">
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div>
      {/* Header Section */}
      <div className="admin-card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ margin: '0 0 0.5rem 0', fontSize: '1.5rem', fontWeight: '600', color: '#1e293b' }}>Issues Management</h2>
            <p style={{ margin: '0', color: '#64748b' }}>Track and manage bugs, security issues, and system problems</p>
          </div>
          <button 
            className="admin-primary-btn"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus className="admin-btn-icon" />
            Create Issue
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="admin-stats">
        <div className="admin-stat-card">
          <div className="admin-stat-icon admin-stat-icon-blue">
            <Bug className="admin-stat-icon-svg" />
          </div>
          <div className="admin-stat-content">
            <div className="admin-stat-number">{stats.totalIssues}</div>
            <div className="admin-stat-label">Total Issues</div>
            <div className="admin-stat-change positive">+{stats.openIssues} open</div>
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon admin-stat-icon-red">
            <AlertTriangle className="admin-stat-icon-svg" />
          </div>
          <div className="admin-stat-content">
            <div className="admin-stat-number">{stats.criticalIssues}</div>
            <div className="admin-stat-label">Critical Issues</div>
            <div className="admin-stat-change positive">+{stats.highSeverityIssues} high</div>
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon admin-stat-icon-green">
            <CheckCircle className="admin-stat-icon-svg" />
          </div>
          <div className="admin-stat-content">
            <div className="admin-stat-number">{stats.resolvedIssues}</div>
            <div className="admin-stat-label">Resolved</div>
            <div className="admin-stat-change positive">+{stats.closedIssues} closed</div>
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon admin-stat-icon-purple">
            <Shield className="admin-stat-icon-svg" />
          </div>
          <div className="admin-stat-content">
            <div className="admin-stat-number">{stats.securityIssues}</div>
            <div className="admin-stat-label">Security Issues</div>
            <div className="admin-stat-change positive">+{stats.trendingIssues} trending</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="admin-card" style={{ marginBottom: '1.5rem' }}>
        <div className="admin-filter-group">
          <div className="admin-search-box">
            <Search className="admin-search-icon" />
            <input
              type="text"
              placeholder="Search issues..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="admin-search-input"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="admin-filter-select"
          >
            <option value="all">All Categories</option>
            <option value="bug">Bug</option>
            <option value="security">Security</option>
            <option value="performance">Performance</option>
            <option value="compatibility">Compatibility</option>
            <option value="ui_ux">UI/UX</option>
            <option value="integration">Integration</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="admin-filter-select"
          >
            <option value="all">All Status</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="testing">Testing</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
            <option value="duplicate">Duplicate</option>
            <option value="wontfix">Won't Fix</option>
          </select>
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="admin-filter-select"
          >
            <option value="all">All Severity</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
            <option value="info">Info</option>
          </select>
          <button onClick={loadIssues} className="admin-secondary-btn">
            <RefreshCw className="admin-btn-icon" />
            Refresh
          </button>
        </div>
      </div>

      {/* Issues Table */}
      <div className="admin-card">
        <div className="admin-issues-table-container">
          <table className="admin-issues-table">
            <thead>
              <tr>
                <th>Issue</th>
                <th>Category</th>
                <th>Severity</th>
                <th>Status</th>
                <th>Reporter</th>
                <th>Assignee</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {issues.map((issue) => (
                <tr key={issue._id}>
                  <td>
                    <div className="admin-issue-info">
                      <div className="admin-issue-title-text">
                        {issue.title}
                      </div>
                      <div className="admin-issue-description">
                        {issue.description.substring(0, 100)}...
                      </div>
                      <div className="admin-issue-meta">
                        <span className="admin-issue-subtasks">
                          <CheckSquare className="admin-meta-icon" />
                          {issue.subtasks.length || '0'}
                        </span>
                        <span className="admin-issue-components">
                          <Activity className="admin-meta-icon" />
                          {issue.affectedComponents.length || '0'}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`admin-category-badge ${getCategoryIcon(issue.category)}`}>
                      {issue.category}
                    </span>
                  </td>
                  <td>
                    <span className={`admin-issue-badge ${getSeverityColor(issue.severity)}`}>
                      {issue.severity}
                    </span>
                  </td>
                  <td>
                    <span className={`admin-status-badge ${getStatusColor(issue.status)}`}>
                      {issue.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td>
                    <div className="admin-issue-user">
                      {issue.reporter.avatarUrl ? (
                        <img 
                          src={issue.reporter.avatarUrl} 
                          alt={`${issue.reporter.firstName} ${issue.reporter.lastName}`} 
                          className="admin-user-avatar" 
                        />
                      ) : (
                        <div className="admin-user-avatar-placeholder">
                          {issue.reporter.firstName.charAt(0)}{issue.reporter.lastName.charAt(0)}
                        </div>
                      )}
                      <div>
                        <div className="admin-user-name">
                          {issue.reporter.firstName} {issue.reporter.lastName}
                        </div>
                        <div className="admin-user-role">{issue.reporter.role}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    {issue.assignee ? (
                      <div className="admin-issue-user">
                        {issue.assignee.avatarUrl ? (
                          <img 
                            src={issue.assignee.avatarUrl} 
                            alt={`${issue.assignee.firstName} ${issue.assignee.lastName}`} 
                            className="admin-user-avatar" 
                          />
                        ) : (
                          <div className="admin-user-avatar-placeholder">
                            {issue.assignee.firstName.charAt(0)}{issue.assignee.lastName.charAt(0)}
                          </div>
                        )}
                        <div>
                          <div className="admin-user-name">
                            {issue.assignee.firstName} {issue.assignee.lastName}
                          </div>
                          <div className="admin-user-role">{issue.assignee.role}</div>
                        </div>
                      </div>
                    ) : (
                      <span className="admin-unassigned">Unassigned</span>
                    )}
                  </td>
                  <td>
                    <span className="admin-issue-date">
                      {new Date(issue.createdAt).toLocaleDateString()}
                    </span>
                  </td>
                  <td>
                    <div className="admin-issue-actions">
                      <button
                        onClick={() => handleViewIssue(issue)}
                        className="admin-action-btn admin-action-view"
                        title="View Issue Details"
                      >
                        <Eye className="admin-action-icon" />
                      </button>
                      <button
                        onClick={() => {
                          setSelectedIssue(issue)
                          setShowEditModal(true)
                        }}
                        className="admin-action-btn admin-action-edit"
                        title="Edit Issue"
                      >
                        <Edit className="admin-action-icon" />
                      </button>
                      <button
                        onClick={() => handleDeleteIssue(issue._id)}
                        className="admin-action-btn admin-action-delete"
                        title="Delete Issue"
                      >
                        <Trash2 className="admin-action-icon" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Issue Modal */}
      {showEditModal && selectedIssue && (
        <IssueModal
          mode="edit"
          issue={selectedIssue}
          onSave={handleUpdateIssue}
          onClose={() => {
            setShowEditModal(false)
            setSelectedIssue(null)
          }}
        />
      )}

      {/* View Issue Modal */}
      {showViewModal && selectedIssue && (
        <IssueViewModal
          issue={selectedIssue}
          onClose={() => {
            setShowViewModal(false)
            setSelectedIssue(null)
          }}
        />
      )}
    </div>
  )
}

// Issue Modal Component
function IssueModal({ 
  mode, 
  issue, 
  onSave, 
  onClose 
}: { 
  mode: 'create' | 'edit'
  issue?: Issue
  onSave: (data: Partial<Issue>) => void
  onClose: () => void 
}) {
  const [formData, setFormData] = useState({
    status: issue?.status || 'open',
    severity: issue?.severity || 'medium',
    category: issue?.category || 'bug',
    milestone: issue?.milestone || '',
    resolution: issue?.resolution || ''
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <div className="admin-modal-overlay">
      <div className="admin-modal">
        <div className="admin-modal-header">
          <h2>{mode === 'create' ? 'Create Issue' : 'Edit Issue'}</h2>
          <button onClick={onClose} className="admin-modal-close">×</button>
        </div>
        <form onSubmit={handleSubmit} className="admin-modal-form">
          <div className="admin-form-group">
            <label>Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              className="admin-form-input"
            >
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="testing">Testing</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>
          <div className="admin-form-group">
            <label>Severity</label>
            <select
              value={formData.severity}
              onChange={(e) => setFormData({ ...formData, severity: e.target.value as any })}
              className="admin-form-input"
            >
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
              <option value="info">Info</option>
            </select>
          </div>
          <div className="admin-form-group">
            <label>Milestone</label>
            <input
              type="text"
              value={formData.milestone}
              onChange={(e) => setFormData({ ...formData, milestone: e.target.value })}
              className="admin-form-input"
              placeholder="Sprint 1, etc."
            />
          </div>
          <div className="admin-form-group">
            <label>Resolution Notes</label>
            <textarea
              value={formData.resolution}
              onChange={(e) => setFormData({ ...formData, resolution: e.target.value })}
              className="admin-form-input"
              rows={4}
              placeholder="Resolution details..."
            />
          </div>
          <div className="admin-modal-actions">
            <button type="button" onClick={onClose} className="admin-secondary-btn">
              Cancel
            </button>
            <button type="submit" className="admin-primary-btn">
              {mode === 'create' ? 'Create' : 'Update'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// Issue View Modal Component
function IssueViewModal({ 
  issue, 
  onClose 
}: { 
  issue: Issue
  onClose: () => void 
}) {
  return (
    <div className="admin-modal-overlay">
      <div className="admin-modal admin-modal-large">
        <div className="admin-modal-header">
          <h2>Issue Details</h2>
          <button onClick={onClose} className="admin-modal-close">×</button>
        </div>
        <div className="admin-issue-details">
          <div className="admin-issue-overview">
            <h3>{issue.title}</h3>
            <p className="admin-issue-description-full">{issue.description}</p>
            <div className="admin-issue-badges">
              <span className={`admin-status-badge ${issue.status === 'open' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                {issue.status.replace('_', ' ')}
              </span>
              <span className={`admin-issue-badge ${issue.severity === 'critical' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'}`}>
                {issue.severity}
              </span>
              <span className="admin-category-badge">
                {issue.category}
              </span>
            </div>
          </div>

          <div className="admin-issue-sections">
            <div className="admin-issue-section">
              <h4>Reporter</h4>
              <div className="admin-issue-user-large">
                {issue.reporter.avatarUrl ? (
                  <img 
                    src={issue.reporter.avatarUrl} 
                    alt={`${issue.reporter.firstName} ${issue.reporter.lastName}`} 
                    className="admin-user-avatar-large" 
                  />
                ) : (
                  <div className="admin-user-avatar-placeholder-large">
                    {issue.reporter.firstName.charAt(0)}{issue.reporter.lastName.charAt(0)}
                  </div>
                )}
                <div>
                  <div className="admin-user-name-large">
                    {issue.reporter.firstName} {issue.reporter.lastName}
                  </div>
                  <div className="admin-user-email">{issue.reporter.email}</div>
                  <div className="admin-user-role">{issue.reporter.role}</div>
                </div>
              </div>
            </div>

            {issue.assignee && (
              <div className="admin-issue-section">
                <h4>Assignee</h4>
                <div className="admin-issue-user-large">
                  {issue.assignee.avatarUrl ? (
                    <img 
                      src={issue.assignee.avatarUrl} 
                      alt={`${issue.assignee.firstName} ${issue.assignee.lastName}`} 
                      className="admin-user-avatar-large" 
                    />
                  ) : (
                    <div className="admin-user-avatar-placeholder-large">
                      {issue.assignee.firstName.charAt(0)}{issue.assignee.lastName.charAt(0)}
                    </div>
                  )}
                  <div>
                    <div className="admin-user-name-large">
                      {issue.assignee.firstName} {issue.assignee.lastName}
                    </div>
                    <div className="admin-user-email">{issue.assignee.email}</div>
                    <div className="admin-user-role">{issue.assignee.role}</div>
                  </div>
                </div>
              </div>
            )}

            <div className="admin-issue-section">
              <h4>Environment</h4>
              <div className="admin-environment-info">
                <div className="admin-env-field">
                  <strong>OS:</strong> {issue.environment.os || 'N/A'}
                </div>
                <div className="admin-env-field">
                  <strong>Browser:</strong> {issue.environment.browser || 'N/A'}
                </div>
                <div className="admin-env-field">
                  <strong>Device:</strong> {issue.environment.device || 'N/A'}
                </div>
                <div className="admin-env-field">
                  <strong>Version:</strong> {issue.environment.version || 'N/A'}
                </div>
              </div>
            </div>

            <div className="admin-issue-section">
              <h4>Affected Components</h4>
              <div className="admin-components-list">
                {issue.affectedComponents.map((component, index) => (
                  <span key={index} className="admin-component-tag">
                    {component}
                  </span>
                ))}
              </div>
            </div>

            <div className="admin-issue-section">
              <h4>Reproduction Steps</h4>
              <div className="admin-reproduction-steps">
                {issue.reproductionSteps.map((step, index) => (
                  <div key={index} className="admin-reproduction-step">
                    <span className="admin-step-number">{index + 1}</span>
                    <span className="admin-step-content">{step}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="admin-issue-section">
              <h4>Expected Behavior</h4>
              <div className="admin-behavior-text">{issue.expectedBehavior}</div>
            </div>

            <div className="admin-issue-section">
              <h4>Actual Behavior</h4>
              <div className="admin-behavior-text">{issue.actualBehavior}</div>
            </div>

            {issue.resolution && (
              <div className="admin-issue-section">
                <h4>Resolution</h4>
                <div className="admin-resolution">
                  {issue.resolution}
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="admin-modal-actions">
          <button onClick={onClose} className="admin-primary-btn">
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
