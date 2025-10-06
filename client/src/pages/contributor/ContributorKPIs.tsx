import React, { useState, useEffect } from 'react'
import { useAuth } from '../../state/AuthContext'
import { 
  Target, 
  TrendingUp,
  TrendingDown,
  BarChart3,
  Award,
  Clock,
  CheckCircle,
  AlertCircle,
  Calendar,
  Users
} from 'lucide-react'

interface KPI {
  id: string
  name: string
  value: number
  target: number
  unit: string
  trend: 'up' | 'down' | 'stable'
  change: number
  period: string
}

interface PerformanceData {
  taskCompletion: number
  onTimeDelivery: number
  qualityScore: number
  collaborationScore: number
  hoursLogged: number
  projectsCompleted: number
  averageTaskTime: number
  teamSatisfaction: number
}

export default function ContributorKPIs() {
  const { user } = useAuth()
  const [kpis, setKpis] = useState<KPI[]>([])
  const [performanceData, setPerformanceData] = useState<PerformanceData | null>(null)
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'quarter' | 'year'>('month')

  // Mock data - replace with actual API calls
  useEffect(() => {
    const mockKPIs: KPI[] = [
      {
        id: '1',
        name: 'Task Completion Rate',
        value: 85,
        target: 90,
        unit: '%',
        trend: 'up',
        change: 5,
        period: 'This month'
      },
      {
        id: '2',
        name: 'On-Time Delivery',
        value: 78,
        target: 80,
        unit: '%',
        trend: 'down',
        change: -2,
        period: 'This month'
      },
      {
        id: '3',
        name: 'Quality Score',
        value: 92,
        target: 85,
        unit: '%',
        trend: 'up',
        change: 3,
        period: 'This month'
      },
      {
        id: '4',
        name: 'Collaboration Score',
        value: 88,
        target: 85,
        unit: '%',
        trend: 'stable',
        change: 0,
        period: 'This month'
      },
      {
        id: '5',
        name: 'Hours Logged',
        value: 160,
        target: 160,
        unit: 'hours',
        trend: 'up',
        change: 8,
        period: 'This month'
      },
      {
        id: '6',
        name: 'Projects Completed',
        value: 3,
        target: 2,
        unit: 'projects',
        trend: 'up',
        change: 1,
        period: 'This quarter'
      }
    ]
    setKpis(mockKPIs)

    const mockPerformanceData: PerformanceData = {
      taskCompletion: 85,
      onTimeDelivery: 78,
      qualityScore: 92,
      collaborationScore: 88,
      hoursLogged: 160,
      projectsCompleted: 3,
      averageTaskTime: 4.2,
      teamSatisfaction: 8.5
    }
    setPerformanceData(mockPerformanceData)
  }, [])

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4" />
      case 'down': return <TrendingDown className="w-4 h-4" />
      default: return <BarChart3 className="w-4 h-4" />
    }
  }

  const getTrendColor = (trend: string, change: number) => {
    if (trend === 'up') return 'trend-up'
    if (trend === 'down') return 'trend-down'
    return 'trend-stable'
  }

  const getPerformanceLevel = (value: number, target: number) => {
    const percentage = (value / target) * 100
    if (percentage >= 100) return 'excellent'
    if (percentage >= 90) return 'good'
    if (percentage >= 80) return 'average'
    return 'needs-improvement'
  }

  const getPerformanceColor = (level: string) => {
    switch (level) {
      case 'excellent': return 'performance-excellent'
      case 'good': return 'performance-good'
      case 'average': return 'performance-average'
      default: return 'performance-needs-improvement'
    }
  }

  return (
    <div className="contributor-kpis">
      <div className="contributor-kpis-header">
        <div className="contributor-page-title">
          <h1>My KPIs</h1>
          <p>Track your performance metrics and key indicators</p>
        </div>
        
        <div className="contributor-kpis-controls">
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

      {/* Performance Overview */}
      {performanceData && (
        <div className="contributor-performance-overview">
          <div className="contributor-performance-card">
            <div className="contributor-performance-header">
              <Award className="w-6 h-6" />
              <h3>Overall Performance</h3>
            </div>
            <div className="contributor-performance-score">
              <span className="contributor-score-value">8.5</span>
              <span className="contributor-score-label">out of 10</span>
            </div>
            <div className="contributor-performance-breakdown">
              <div className="contributor-performance-item">
                <span>Task Completion</span>
                <span className={getPerformanceColor(getPerformanceLevel(performanceData.taskCompletion, 90))}>
                  {performanceData.taskCompletion}%
                </span>
              </div>
              <div className="contributor-performance-item">
                <span>Quality Score</span>
                <span className={getPerformanceColor(getPerformanceLevel(performanceData.qualityScore, 85))}>
                  {performanceData.qualityScore}%
                </span>
              </div>
              <div className="contributor-performance-item">
                <span>Team Satisfaction</span>
                <span className={getPerformanceColor(getPerformanceLevel(performanceData.teamSatisfaction, 8))}>
                  {performanceData.teamSatisfaction}/10
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="contributor-kpis-grid">
        {kpis.map(kpi => {
          const performanceLevel = getPerformanceLevel(kpi.value, kpi.target)
          const isTargetMet = kpi.value >= kpi.target
          
          return (
            <div key={kpi.id} className="contributor-kpi-card">
              <div className="contributor-kpi-header">
                <div className="contributor-kpi-title">
                  <Target className="w-5 h-5" />
                  <h3>{kpi.name}</h3>
                </div>
                <div className={`contributor-kpi-trend ${getTrendColor(kpi.trend, kpi.change)}`}>
                  {getTrendIcon(kpi.trend)}
                  <span>{kpi.change > 0 ? '+' : ''}{kpi.change}{kpi.unit}</span>
                </div>
              </div>

              <div className="contributor-kpi-content">
                <div className="contributor-kpi-value">
                  <span className="contributor-kpi-number">{kpi.value}</span>
                  <span className="contributor-kpi-unit">{kpi.unit}</span>
                </div>

                <div className="contributor-kpi-target">
                  <span>Target: {kpi.target}{kpi.unit}</span>
                  <span className={`contributor-kpi-status ${isTargetMet ? 'target-met' : 'target-missed'}`}>
                    {isTargetMet ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      <AlertCircle className="w-4 h-4" />
                    )}
                  </span>
                </div>

                <div className="contributor-kpi-progress">
                  <div className="contributor-progress-bar">
                    <div 
                      className={`contributor-progress-fill ${getPerformanceColor(performanceLevel)}`}
                      style={{ width: `${Math.min((kpi.value / kpi.target) * 100, 100)}%` }}
                    ></div>
                  </div>
                  <span className="contributor-progress-text">
                    {Math.round((kpi.value / kpi.target) * 100)}%
                  </span>
                </div>

                <div className="contributor-kpi-period">
                  <Calendar className="w-4 h-4" />
                  <span>{kpi.period}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Detailed Metrics */}
      <div className="contributor-detailed-metrics">
        <h2>Detailed Metrics</h2>
        <div className="contributor-metrics-grid">
          <div className="contributor-metric-item">
            <Clock className="w-5 h-5" />
            <div className="contributor-metric-content">
              <span className="contributor-metric-label">Average Task Time</span>
              <span className="contributor-metric-value">{performanceData?.averageTaskTime}h</span>
            </div>
          </div>

          <div className="contributor-metric-item">
            <Users className="w-5 h-5" />
            <div className="contributor-metric-content">
              <span className="contributor-metric-label">Team Collaboration</span>
              <span className="contributor-metric-value">{performanceData?.collaborationScore}%</span>
            </div>
          </div>

          <div className="contributor-metric-item">
            <CheckCircle className="w-5 h-5" />
            <div className="contributor-metric-content">
              <span className="contributor-metric-label">On-Time Delivery</span>
              <span className="contributor-metric-value">{performanceData?.onTimeDelivery}%</span>
            </div>
          </div>

          <div className="contributor-metric-item">
            <BarChart3 className="w-5 h-5" />
            <div className="contributor-metric-content">
              <span className="contributor-metric-label">Hours This Month</span>
              <span className="contributor-metric-value">{performanceData?.hoursLogged}h</span>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Insights */}
      <div className="contributor-performance-insights">
        <h2>Performance Insights</h2>
        <div className="contributor-insights-list">
          <div className="contributor-insight-item insight-positive">
            <TrendingUp className="w-5 h-5" />
            <div className="contributor-insight-content">
              <h4>Excellent Quality Score</h4>
              <p>Your quality score of 92% exceeds the target of 85%. Keep up the great work!</p>
            </div>
          </div>

          <div className="contributor-insight-item insight-warning">
            <AlertCircle className="w-5 h-5" />
            <div className="contributor-insight-content">
              <h4>On-Time Delivery Needs Attention</h4>
              <p>Your on-time delivery rate is 78%, below the 80% target. Focus on better time management.</p>
            </div>
          </div>

          <div className="contributor-insight-item insight-positive">
            <Award className="w-5 h-5" />
            <div className="contributor-insight-content">
              <h4>Strong Team Collaboration</h4>
              <p>Your collaboration score of 88% shows excellent teamwork skills.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
