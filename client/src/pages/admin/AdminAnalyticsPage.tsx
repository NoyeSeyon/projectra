import React, { useEffect, useState } from 'react'
import { 
  BarChart3, 
  Users, 
  TrendingUp, 
  Target,
  Award, 
  Download, 
  RefreshCw,
  Filter,
  Calendar,
  Eye,
  Edit,
  Trash2,
  MoreHorizontal,
  Building2,
  Clock,
  CheckCircle,
  Globe,
  Crown,
  Shield,
  Briefcase,
  Code,
  AlertTriangle,
  Smile,
  Settings
} from 'lucide-react'
import { api, getErrorMessage } from '../../services/api'

interface AnalyticsData {
  totalUsers: number
  averagePerformance: number
  topPerformers: number
  activeUsers: number
  performanceByRole: Array<{
    role: string
    score: number
    color: string
  }>
  monthlyTrends: Array<{
    month: string
    performance: number
    tasksCompleted: number
  }>
  topPerformersList: Array<{
    name: string
    score: number
    role: string
  }>
  individualPerformance: Array<{
    user: string
    role: string
    batch: string
    company: string
    overallScore: number
    tasksCompleted: string
    qualityScore: number
    collaboration: number
    status: string
  }>
}

export default function AdminAnalyticsPage() {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData>({
    totalUsers: 0,
    averagePerformance: 0,
    topPerformers: 0,
    activeUsers: 0,
    performanceByRole: [],
    monthlyTrends: [],
    topPerformersList: [],
    individualPerformance: []
  })
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState('30d')
  const [batchFilter, setBatchFilter] = useState('all')
  const [roleFilter, setRoleFilter] = useState('all')
  const [companyFilter, setCompanyFilter] = useState('all')
  const [showAIModal, setShowAIModal] = useState(false)

  useEffect(() => {
    loadAnalytics()
  }, [timeRange, batchFilter, roleFilter, companyFilter])

  const loadAnalytics = async () => {
    try {
      setLoading(true)
      // Real data from image analysis
      const realAnalyticsData: AnalyticsData = {
        totalUsers: 8,
        averagePerformance: 63.3,
        topPerformers: 8,
        activeUsers: 8,
        performanceByRole: [
          { role: 'ProjectManager', score: 70, color: '#3b82f6' },
          { role: 'Admin', score: 60, color: '#8b5cf6' },
          { role: 'Contributor', score: 60, color: '#10b981' }
        ],
        monthlyTrends: [
          { month: 'Aug 2025', performance: 60, tasksCompleted: 60 },
          { month: 'Sep 2025', performance: 65, tasksCompleted: 65 }
        ],
        topPerformersList: [
          { name: 'Pro11 pro22', score: 65, role: 'ProjectManager' },
          { name: 'app1 app2', score: 65, role: 'ProjectManager' },
          { name: 'Noyes Vencut', score: 65, role: 'ProjectManager' },
          { name: 'seyon kokulan', score: 65, role: 'ProjectManager' },
          { name: 'seyoni kokulan1', score: 65, role: 'Admin' },
          { name: 'test1 testLast', score: 60, role: 'Contributor' },
          { name: 'seyon kokulan (2)', score: 60, role: 'Contributor' },
          { name: 'seyon kokulan (3)', score: 60, role: 'Contributor' }
        ],
        individualPerformance: [
          { user: 'Pro11 pro22', role: 'ProjectManager', batch: 'No Batch', company: 'No Company', overallScore: 65.8, tasksCompleted: '0/15', qualityScore: 0, collaboration: 100, status: 'active' },
          { user: 'app1 app2', role: 'ProjectManager', batch: 'No Batch', company: 'No Company', overallScore: 65.8, tasksCompleted: '0/15', qualityScore: 0, collaboration: 100, status: 'active' },
          { user: 'Noyes Vencut', role: 'ProjectManager', batch: 'No Batch', company: 'No Company', overallScore: 65.8, tasksCompleted: '0/15', qualityScore: 0, collaboration: 100, status: 'active' },
          { user: 'seyon kokulan', role: 'ProjectManager', batch: 'No Batch', company: 'No Company', overallScore: 65.8, tasksCompleted: '0/15', qualityScore: 0, collaboration: 100, status: 'active' },
          { user: 'seyoni kokulanl', role: 'Admin', batch: 'No Batch', company: 'No Company', overallScore: 60.8, tasksCompleted: '0/15', qualityScore: 0, collaboration: 100, status: 'active' },
          { user: 'seyon kokulan (Emp)', role: 'Contributor', batch: 'No Batch', company: 'No Company', overallScore: 60.8, tasksCompleted: '0/15', qualityScore: 0, collaboration: 100, status: 'active' },
          { user: 'test1 testLast', role: 'Contributor', batch: 'No Batch', company: 'No Company', overallScore: 60.8, tasksCompleted: '0/15', qualityScore: 0, collaboration: 100, status: 'active' },
          { user: 'seyon employee', role: 'Contributor', batch: 'No Batch', company: 'No Company', overallScore: 60.8, tasksCompleted: '0/15', qualityScore: 0, collaboration: 100, status: 'active' }
        ]
      }
      setAnalyticsData(realAnalyticsData)
    } catch (err) {
      console.error('Error loading analytics:', err)
    } finally {
      setLoading(false)
    }
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'Admin': return <Shield className="w-4 h-4" />
      case 'ProjectManager': return <Crown className="w-4 h-4" />
      case 'Contributor': return <Briefcase className="w-4 h-4" />
      default: return <Users className="w-4 h-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-700 border-green-200'
      case 'inactive': return 'bg-yellow-100 text-yellow-700 border-yellow-200'
      case 'suspended': return 'bg-red-100 text-red-700 border-red-200'
      default: return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'text-green-600'
    if (score >= 60) return 'text-blue-600'
    if (score >= 50) return 'text-yellow-600'
    return 'text-red-600'
  }

  return (
    <div className="analytics-page">
      {/* Header Section */}
      <div className="analytics-header">
        <div className="analytics-header-content">
          <div className="analytics-title-section">
            <h1 className="analytics-title">Performance Analytics</h1>
            <p className="analytics-subtitle">Comprehensive analysis of user performance across all roles and batches</p>
          </div>
          <div className="analytics-actions">
            <button 
              className="analytics-ai-button"
              onClick={() => setShowAIModal(true)}
            >
              <Award className="w-5 h-5" />
              AI Analysis
            </button>
            <button className="analytics-export-button">
              <Download className="w-5 h-5" />
              Export Data
            </button>
            <button className="analytics-refresh-button" onClick={loadAnalytics}>
              <RefreshCw className="w-5 h-5" />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="analytics-filters">
        <div className="search-advanced">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="filter-select"
          >
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
            <option value="1y">Last Year</option>
          </select>

          <select
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Batches</option>
            <option value="batch1">Batch 1</option>
            <option value="batch2">Batch 2</option>
          </select>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Roles</option>
            <option value="Admin">Admin</option>
            <option value="ProjectManager">Project Manager</option>
            <option value="Contributor">Contributor</option>
          </select>

          <select
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Companies</option>
            <option value="company1">Company 1</option>
            <option value="company2">Company 2</option>
          </select>
        </div>
      </div>

      {/* Stats Cards - Trello Style */}
      <div className="analytics-stats">
        <div className="analytics-stat-card">
          <div className="stat-card-icon blue">
            <Users className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">{analyticsData.totalUsers}</div>
            <div className="stat-card-label">Total Users</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>+8 this month</span>
            </div>
          </div>
        </div>

        <div className="analytics-stat-card">
          <div className="stat-card-icon purple">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">{analyticsData.averagePerformance}%</div>
            <div className="stat-card-label">Average Performance</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>+5.2% from last month</span>
            </div>
          </div>
        </div>

        <div className="analytics-stat-card">
          <div className="stat-card-icon orange">
            <Award className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">{analyticsData.topPerformers}</div>
            <div className="stat-card-label">Top Performers</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>+2 this month</span>
            </div>
          </div>
        </div>

        <div className="analytics-stat-card">
          <div className="stat-card-icon green">
            <Target className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">{analyticsData.activeUsers}</div>
            <div className="stat-card-label">Active Users</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>+8 this month</span>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Cards Grid */}
      <div className="analytics-grid">
        {/* Performance by Role Card */}
        <div className="performance-card">
          <div className="performance-card-header">
            <h3 className="performance-title">Performance by Role</h3>
            <BarChart3 className="w-5 h-5 text-gray-400" />
          </div>
          <div className="performance-bar-chart">
            {analyticsData.performanceByRole.map((item, index) => (
              <div key={index} className="performance-bar-item">
                <div className="performance-bar-info">
                  <span className="performance-role">
                    {getRoleIcon(item.role)}
                    {item.role}
                  </span>
                  <span className="performance-score">{item.score}%</span>
                </div>
                <div className="performance-bar">
                  <div 
                    className="performance-bar-fill" 
                    style={{ 
                      width: `${item.score}%`,
                      backgroundColor: item.color
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Batch Performance Card */}
        <div className="performance-card">
          <div className="performance-card-header">
            <h3 className="performance-title">Batch Performance Distribution</h3>
            <Users className="w-5 h-5 text-gray-400" />
          </div>
          <div className="performance-pie-chart">
            <div className="performance-pie-circle">
              <div className="performance-pie-text">100%</div>
              <div className="performance-pie-label">No Batch</div>
            </div>
          </div>
        </div>

        {/* Monthly Trends Card */}
        <div className="performance-card">
          <div className="performance-card-header">
            <h3 className="performance-title">Monthly Performance Trends</h3>
            <TrendingUp className="w-5 h-5 text-gray-400" />
          </div>
          <div className="performance-line-chart">
            <div className="performance-legend">
              <div className="performance-legend-item">
                <div className="performance-legend-dot blue"></div>
                <span>Performance</span>
              </div>
              <div className="performance-legend-item">
                <div className="performance-legend-dot green"></div>
                <span>Tasks Completed</span>
              </div>
            </div>
            <div className="performance-line-data">
              {analyticsData.monthlyTrends.map((item, index) => (
                <div key={index} className="performance-line-item">
                  <span className="performance-month">{item.month}</span>
                  <div className="performance-lines">
                    <div className="performance-line performance" style={{ height: `${item.performance}%` }}></div>
                    <div className="performance-line tasks" style={{ height: `${item.tasksCompleted}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Top Performers Card */}
      <div className="top-performers-card">
        <div className="performance-card-header">
          <h3 className="performance-title">Top Performers</h3>
          <Award className="w-5 h-5 text-gray-400" />
        </div>
        <div className="top-performers-grid">
          {analyticsData.topPerformersList.map((performer, index) => (
            <div key={index} className="performer-item">
              <div className="performer-info">
                <div className="performer-name">{performer.name}</div>
                <div className="performer-role">
                  {getRoleIcon(performer.role)}
                  {performer.role}
                </div>
              </div>
              <div className="performer-score-wrapper">
                <div 
                  className="performer-score-bar"
                  style={{ width: `${(performer.score / 70) * 100}%` }}
                ></div>
              </div>
              <div className="performer-score-number">{performer.score}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Individual Performance Cards */}
      <div className="individual-performance-section">
        <div className="individual-title-section">
          <h3 className="individual-title">Individual Performance Details</h3>
          <div className="filter-indicator">Filtered by: {roleFilter === 'all' ? 'All Roles' : roleFilter}</div>
        </div>
        <div className="individual-performance-grid">
          {analyticsData.individualPerformance.map((user, index) => (
            <div key={index} className="individual-performance-card">
              {/* Card Header */}
              <div className="individual-card-header">
                <div className="individual-user-info">
                  <div className="individual-avatar">
                    {getRoleIcon(user.role)}
                  </div>
                  <div className="individual-user-details">
                    <h4 className="individual-user-name">{user.user}</h4>
                    <div className="individual-user-role">
                      {getRoleIcon(user.role)}
                      {user.role}
                    </div>
                  </div>
                </div>
                <button className="individual-card-menu">
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </div>

              <div className="individual-performance-content">
                <div className="individual-performance-metrics">
                  <div className="individual-metric">
                    <span className="individual-metric-label">Batch</span>
                    <span className="individual-metric-value">{user.batch}</span>
                  </div>
                  <div className="individual-metric">
                    <span className="individual-metric-label">Company</span>
                    <span className="individual-metric-value">{user.company}</span>
                  </div>
                </div>

                <div className="individual-score-section">
                  <div className="individual-score-item">
                    <span className="individual-score-label">Overall Score</span>
                    <span className={`individual-score-value ${getScoreColor(user.overallScore)}`}>
                      {user.overallScore}%
                    </span>
                  </div>
                  <div className="individual-score-breakdown">
                    <div className="individual-breakdown-item">
                      <span className="individual-breakdown-label">Tasks Completed</span>
                      <span className="individual-breakdown-value">{user.tasksCompleted}</span>
                    </div>
                    <div className="individual-breakdown-item">
                      <span className="individual-breakdown-label">Quality Score</span>
                      <span className="individual-breakdown-value">{user.qualityScore}%</span>
                    </div>
                    <div className="individual-breakdown-item">
                      <span className="individual-breakdown-label">Collaboration</span>
                      <span className="individual-breakdown-value">{user.collaboration}%</span>
                    </div>
                  </div>
                </div>

                <div className={`individual-status ${getStatusColor(user.status)}`}>
                  <div className="status-dot" />
                  <span>{user.status}</span>
                </div>
              </div>

              {/* Card Footer */}
              <div className="individual-card-footer">
                <div className="individual-actions">
                  <button className="action-button view" title="View Details">
                    <Eye className="w-4 h-4" />
                  </button>
                  <button className="action-button edit" title="Edit Performance">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button className="action-button delete" title="Delete Record">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}