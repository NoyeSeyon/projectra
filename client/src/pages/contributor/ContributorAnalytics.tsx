import React, { useState, useEffect } from 'react'
import { useAuth } from '../../state/AuthContext'
import { 
  BarChart3, 
  TrendingUp,
  TrendingDown,
  Target,
  Clock,
  CheckCircle,
  AlertCircle,
  Calendar,
  Users,
  Award,
  Activity
} from 'lucide-react'

interface AnalyticsData {
  taskCompletion: {
    current: number
    previous: number
    trend: 'up' | 'down' | 'stable'
  }
  productivity: {
    hoursWorked: number
    tasksCompleted: number
    averageTaskTime: number
  }
  quality: {
    score: number
    trend: 'up' | 'down' | 'stable'
    reviews: number
  }
  collaboration: {
    score: number
    teamInteractions: number
    feedbackReceived: number
  }
  projectPerformance: Array<{
    project: string
    completionRate: number
    tasksCompleted: number
    hoursSpent: number
  }>
  weeklyActivity: Array<{
    day: string
    tasksCompleted: number
    hoursWorked: number
  }>
}

export default function ContributorAnalytics() {
  const { user } = useAuth()
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null)
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'quarter' | 'year'>('month')
  const [loading, setLoading] = useState(true)

  // Mock data - replace with actual API calls
  useEffect(() => {
    const mockAnalyticsData: AnalyticsData = {
      taskCompletion: {
        current: 85,
        previous: 80,
        trend: 'up'
      },
      productivity: {
        hoursWorked: 160,
        tasksCompleted: 24,
        averageTaskTime: 4.2
      },
      quality: {
        score: 92,
        trend: 'up',
        reviews: 8
      },
      collaboration: {
        score: 88,
        teamInteractions: 45,
        feedbackReceived: 12
      },
      projectPerformance: [
        {
          project: 'E-commerce Platform',
          completionRate: 90,
          tasksCompleted: 12,
          hoursSpent: 80
        },
        {
          project: 'Mobile App Development',
          completionRate: 75,
          tasksCompleted: 8,
          hoursSpent: 60
        },
        {
          project: 'Data Analytics Dashboard',
          completionRate: 95,
          tasksCompleted: 4,
          hoursSpent: 20
        }
      ],
      weeklyActivity: [
        { day: 'Mon', tasksCompleted: 3, hoursWorked: 8 },
        { day: 'Tue', tasksCompleted: 2, hoursWorked: 6 },
        { day: 'Wed', tasksCompleted: 4, hoursWorked: 8 },
        { day: 'Thu', tasksCompleted: 3, hoursWorked: 7 },
        { day: 'Fri', tasksCompleted: 2, hoursWorked: 5 },
        { day: 'Sat', tasksCompleted: 1, hoursWorked: 3 },
        { day: 'Sun', tasksCompleted: 0, hoursWorked: 0 }
      ]
    }
    
    setTimeout(() => {
      setAnalyticsData(mockAnalyticsData)
      setLoading(false)
    }, 1000)
  }, [selectedPeriod])

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4" />
      case 'down': return <TrendingDown className="w-4 h-4" />
      default: return <Activity className="w-4 h-4" />
    }
  }

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return 'trend-up'
      case 'down': return 'trend-down'
      default: return 'trend-stable'
    }
  }

  if (loading) {
    return (
      <div className="contributor-analytics">
        <div className="contributor-loading">
          <div className="contributor-spinner"></div>
          <p>Loading analytics...</p>
        </div>
      </div>
    )
  }

  if (!analyticsData) {
    return (
      <div className="contributor-analytics">
        <div className="contributor-empty-state">
          <BarChart3 className="w-12 h-12" />
          <h3>No analytics data available</h3>
          <p>Analytics data will appear as you complete tasks and projects</p>
        </div>
      </div>
    )
  }

  return (
    <div className="contributor-analytics">
      <div className="contributor-analytics-header">
        <div className="contributor-page-title">
          <h1>My Analytics</h1>
          <p>Track your performance and productivity insights</p>
        </div>
        
        <div className="contributor-analytics-controls">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value as any)}
            className="contributor-period-select"
          >
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
          </select>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="contributor-analytics-metrics">
        <div className="contributor-metric-card">
          <div className="contributor-metric-header">
            <Target className="w-6 h-6" />
            <h3>Task Completion</h3>
          </div>
          <div className="contributor-metric-content">
            <div className="contributor-metric-value">
              {analyticsData.taskCompletion.current}%
            </div>
            <div className={`contributor-metric-trend ${getTrendColor(analyticsData.taskCompletion.trend)}`}>
              {getTrendIcon(analyticsData.taskCompletion.trend)}
              <span>
                {analyticsData.taskCompletion.trend === 'up' ? '+' : ''}
                {analyticsData.taskCompletion.current - analyticsData.taskCompletion.previous}%
              </span>
            </div>
          </div>
        </div>

        <div className="contributor-metric-card">
          <div className="contributor-metric-header">
            <Clock className="w-6 h-6" />
            <h3>Productivity</h3>
          </div>
          <div className="contributor-metric-content">
            <div className="contributor-metric-value">
              {analyticsData.productivity.hoursWorked}h
            </div>
            <div className="contributor-metric-details">
              <span>{analyticsData.productivity.tasksCompleted} tasks</span>
              <span>{analyticsData.productivity.averageTaskTime}h avg</span>
            </div>
          </div>
        </div>

        <div className="contributor-metric-card">
          <div className="contributor-metric-header">
            <Award className="w-6 h-6" />
            <h3>Quality Score</h3>
          </div>
          <div className="contributor-metric-content">
            <div className="contributor-metric-value">
              {analyticsData.quality.score}%
            </div>
            <div className={`contributor-metric-trend ${getTrendColor(analyticsData.quality.trend)}`}>
              {getTrendIcon(analyticsData.quality.trend)}
              <span>{analyticsData.quality.reviews} reviews</span>
            </div>
          </div>
        </div>

        <div className="contributor-metric-card">
          <div className="contributor-metric-header">
            <Users className="w-6 h-6" />
            <h3>Collaboration</h3>
          </div>
          <div className="contributor-metric-content">
            <div className="contributor-metric-value">
              {analyticsData.collaboration.score}%
            </div>
            <div className="contributor-metric-details">
              <span>{analyticsData.collaboration.teamInteractions} interactions</span>
              <span>{analyticsData.collaboration.feedbackReceived} feedback</span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="contributor-analytics-charts">
        {/* Weekly Activity Chart */}
        <div className="contributor-chart-card">
          <div className="contributor-chart-header">
            <h3>Weekly Activity</h3>
            <Calendar className="w-5 h-5" />
          </div>
          <div className="contributor-chart-content">
            <div className="contributor-bar-chart">
              {analyticsData.weeklyActivity.map((day, index) => (
                <div key={index} className="contributor-bar-item">
                  <div className="contributor-bar-label">{day.day}</div>
                  <div className="contributor-bar-container">
                    <div 
                      className="contributor-bar-fill"
                      style={{ 
                        height: `${(day.tasksCompleted / 4) * 100}%`,
                        backgroundColor: '#3b82f6'
                      }}
                    ></div>
                  </div>
                  <div className="contributor-bar-value">{day.tasksCompleted}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Project Performance */}
        <div className="contributor-chart-card">
          <div className="contributor-chart-header">
            <h3>Project Performance</h3>
            <BarChart3 className="w-5 h-5" />
          </div>
          <div className="contributor-chart-content">
            <div className="contributor-project-performance">
              {analyticsData.projectPerformance.map((project, index) => (
                <div key={index} className="contributor-project-item">
                  <div className="contributor-project-info">
                    <h4>{project.project}</h4>
                    <p>{project.tasksCompleted} tasks • {project.hoursSpent}h</p>
                  </div>
                  <div className="contributor-project-progress">
                    <div className="contributor-progress-bar">
                      <div 
                        className="contributor-progress-fill"
                        style={{ width: `${project.completionRate}%` }}
                      ></div>
                    </div>
                    <span className="contributor-progress-text">{project.completionRate}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Insights */}
      <div className="contributor-analytics-insights">
        <h2>Performance Insights</h2>
        <div className="contributor-insights-grid">
          <div className="contributor-insight-card insight-positive">
            <CheckCircle className="w-6 h-6" />
            <div className="contributor-insight-content">
              <h4>Excellent Task Completion</h4>
              <p>Your task completion rate of 85% is above the team average of 78%. Keep up the great work!</p>
            </div>
          </div>

          <div className="contributor-insight-card insight-warning">
            <AlertCircle className="w-6 h-6" />
            <div className="contributor-insight-content">
              <h4>Time Management Opportunity</h4>
              <p>Consider optimizing your task time. Your average of 4.2h per task is slightly above the team average of 3.8h.</p>
            </div>
          </div>

          <div className="contributor-insight-card insight-positive">
            <Award className="w-6 h-6" />
            <div className="contributor-insight-content">
              <h4>High Quality Work</h4>
              <p>Your quality score of 92% demonstrates excellent attention to detail and thoroughness.</p>
            </div>
          </div>

          <div className="contributor-insight-card insight-info">
            <Users className="w-6 h-6" />
            <div className="contributor-insight-content">
              <h4>Strong Collaboration</h4>
              <p>You've had 45 team interactions this period, showing excellent collaboration skills.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Goals and Recommendations */}
      <div className="contributor-analytics-goals">
        <h2>Goals & Recommendations</h2>
        <div className="contributor-goals-grid">
          <div className="contributor-goal-card">
            <Target className="w-5 h-5" />
            <div className="contributor-goal-content">
              <h4>Next Month Goal</h4>
              <p>Aim to complete 30 tasks and maintain quality score above 90%</p>
            </div>
          </div>

          <div className="contributor-goal-card">
            <TrendingUp className="w-5 h-5" />
            <div className="contributor-goal-content">
              <h4>Improvement Area</h4>
              <p>Focus on reducing average task time to 3.5 hours</p>
            </div>
          </div>

          <div className="contributor-goal-card">
            <Users className="w-5 h-5" />
            <div className="contributor-goal-content">
              <h4>Collaboration Goal</h4>
              <p>Increase team interactions to 50+ per month</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
