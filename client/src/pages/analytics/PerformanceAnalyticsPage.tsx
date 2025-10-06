import React, { useEffect, useMemo, useState } from 'react'
import { useAuth } from '@/state/AuthContext'
import { performanceAPI, RankingRow } from '@/services/performance'
import { api } from '@/services/api'
import ReactApexChart from 'react-apexcharts'
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Target, 
  Clock, 
  CheckCircle2, 
  AlertTriangle,
  Award,
  BarChart3,
  PieChart,
  Activity,
  Calendar,
  Download,
  Filter,
  Search,
  Star,
  Zap,
  Brain,
  Lightbulb,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Eye,
  MessageSquare,
  Settings,
  RefreshCw
} from 'lucide-react'

function useAsync<T>(fn: () => Promise<T>, deps: any[] = []) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    let mounted = true
    setLoading(true)
    setError(null)
    fn().then((res) => { if (mounted) setData(res) }).catch((e) => { if (mounted) setError(e?.message || 'Failed to load') }).finally(() => mounted && setLoading(false))
    return () => { mounted = false }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return { data, loading, error, setData }
}

function ScoreBadge({ score }: { score: number }) {
  const getColor = (score: number) => {
    if (score >= 90) return 'text-yellow-600 bg-yellow-100'
    if (score >= 80) return 'text-green-600 bg-green-100'
    if (score >= 70) return 'text-blue-600 bg-blue-100'
    if (score >= 60) return 'text-orange-600 bg-orange-100'
    return 'text-red-600 bg-red-100'
  }
  
  return (
    <span className={`px-3 py-1 rounded-full text-sm font-bold ${getColor(score)}`}>
      {score.toFixed(1)}
    </span>
  )
}

function TrendIndicator({ trend }: { trend: number }) {
  if (trend > 0) return <ArrowUpRight className="h-4 w-4 text-green-600" />
  if (trend < 0) return <ArrowDownRight className="h-4 w-4 text-red-600" />
  return <Minus className="h-4 w-4 text-gray-400" />
}

export default function PerformanceAnalyticsPage() {
  const { user } = useAuth()
  const [period, setPeriod] = useState<'last6months' | 'last12months'>('last6months')
  const [filters, setFilters] = useState({ 
    department: 'All', 
    company: 'All', 
    project: 'All', 
    role: 'All',
    search: ''
  })
  const [selectedMember, setSelectedMember] = useState<string | null>(null)
  const [projects, setProjects] = useState<any[]>([])
  const [teams, setTeams] = useState<any[]>([])

  const metricsQ = useAsync(async () => user ? performanceAPI.getMetrics((user as any).id || (user as any)._id) : null, [user])
  const rankingsQ = useAsync(performanceAPI.getRankings, [])
  const trendsQ = useAsync(() => performanceAPI.getTrends(period), [period])
  const aiQ = useAsync(performanceAPI.getAIInsights, [])
  const benchQ = useAsync(performanceAPI.getBenchmarks, [])

  useEffect(() => {
    // Load projects and teams for filters
    Promise.all([
      api.get('/projects').then(r => setProjects(r.data.projects || [])),
      api.get('/teams').then(r => setTeams(r.data.teams || []))
    ]).catch(console.error)
  }, [])

  const overallTeamScore = useMemo(() => {
    const rows = rankingsQ.data?.ranking || []
    if (!rows.length) return 0
    const avg = rows.reduce((a, b) => a + b.performanceScore, 0) / rows.length
    return Number(avg.toFixed(1))
  }, [rankingsQ.data])

  const topPerformersCount = useMemo(() => (rankingsQ.data?.ranking || []).filter(r => r.performanceScore >= 80).length, [rankingsQ.data])
  const avgCompletionRate = useMemo(() => {
    const rows = rankingsQ.data?.ranking || []
    if (!rows.length) return 0
    return Math.round(rows.reduce((a, b) => a + b.completionRate, 0) / rows.length)
  }, [rankingsQ.data])

  const distribution = rankingsQ.data?.distribution
  const rankingRows: RankingRow[] = (rankingsQ.data?.ranking || [])

  function onExport(type: 'pdf' | 'excel') {
    performanceAPI.generateReport(type === 'pdf' ? 'Quarterly Performance Review' : 'Department Analytics Report').then(({ download }) => {
      window.open(download, '_blank')
    })
  }

  const filteredRankings = useMemo(() => {
    let filtered = rankingRows
    
    if (filters.department !== 'All') {
      filtered = filtered.filter(r => r.role === filters.department)
    }
    if (filters.search) {
      filtered = filtered.filter(r => r.employeeName.toLowerCase().includes(filters.search.toLowerCase()))
    }
    
    return filtered
  }, [rankingRows, filters])

  // Chart configurations for Performance Trends only
  const lineChartOptions: any = {
    chart: {
      id: 'performance-trends',
      toolbar: { show: false },
      background: 'transparent',
      fontFamily: 'Inter, sans-serif'
    },
    xaxis: { 
      categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      labels: {
        style: {
          colors: '#6B7280',
          fontSize: '12px'
        }
      }
    },
    yaxis: {
      labels: {
        style: {
          colors: '#6B7280',
          fontSize: '12px'
        },
        formatter: function (value: number) {
          return value.toFixed(0)
        }
      }
    },
    stroke: { 
      curve: 'smooth' as const,
      width: 3
    },
    legend: { 
      position: 'top' as const,
      fontSize: '14px',
      fontFamily: 'Inter, sans-serif',
      labels: {
        colors: '#374151'
      }
    },
    colors: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'],
    grid: {
      borderColor: '#E5E7EB',
      strokeDashArray: 4
    },
    tooltip: {
      theme: 'light',
      style: {
        fontSize: '12px',
        fontFamily: 'Inter, sans-serif'
      }
    }
  }

  const lineChartSeries = [
    { 
      name: 'Overall Team Performance', 
      data: trendsQ.data?.series.overall || [65, 68, 72, 75, 78, 82] 
    },
    { 
      name: 'Task Completion Rate', 
      data: trendsQ.data?.series.completion || [70, 73, 76, 79, 82, 85] 
    },
    { 
      name: 'Quality Scores', 
      data: trendsQ.data?.series.quality || [75, 77, 79, 81, 83, 85] 
    },
    { 
      name: 'Collaboration', 
      data: trendsQ.data?.series.collaboration || [60, 63, 66, 69, 72, 75] 
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <BarChart3 className="h-8 w-8 text-blue-600" />
                Performance Analytics
              </h1>
              <p className="text-gray-600 mt-2">
                Track contributor performance, project completion rates, and team efficiency
              </p>
            </div>
            <div className="flex items-center gap-3">
              <select 
                value={period} 
                onChange={(e) => setPeriod(e.target.value as any)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
              >
                <option value="last6months">Last 6 Months</option>
                <option value="last12months">Last 12 Months</option>
              </select>
              <button 
                onClick={() => onExport('pdf')}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Export PDF
              </button>
              <button 
                onClick={() => onExport('excel')}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Export Excel
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Filters:</span>
              </div>
              
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search contributors..."
                  value={filters.search}
                  onChange={(e) => setFilters(f => ({ ...f, search: e.target.value }))}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 w-64"
                />
              </div>

              <select 
                value={filters.department} 
                onChange={(e) => setFilters(f => ({ ...f, department: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
              >
                <option value="All">All Departments</option>
                <option value="SE">Software Engineering</option>
                <option value="QA">Quality Assurance</option>
                <option value="UI/UX">UI/UX Design</option>
                <option value="OPS">Operations</option>
              </select>

              <select 
                value={filters.project} 
                onChange={(e) => setFilters(f => ({ ...f, project: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
              >
                <option value="All">All Projects</option>
                {projects.map(p => (
                  <option key={p._id} value={p._id}>{p.name}</option>
                ))}
              </select>

              <button 
                onClick={() => setFilters({ department: 'All', company: 'All', project: 'All', role: 'All', search: '' })}
                className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Team Performance</p>
                <p className="text-2xl font-bold text-gray-900">{overallTeamScore}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <TrendIndicator trend={4.2} />
              <span className="text-green-600 font-medium">+4.2% from last month</span>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Award className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Top Performers</p>
                <p className="text-2xl font-bold text-gray-900">{topPerformersCount}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <TrendIndicator trend={2} />
              <span className="text-green-600 font-medium">+2 this month</span>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Completion Rate</p>
                <p className="text-2xl font-bold text-gray-900">{avgCompletionRate}%</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <TrendIndicator trend={3.1} />
              <span className="text-green-600 font-medium">+3.1% improvement</span>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <Clock className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Avg. Response Time</p>
                <p className="text-2xl font-bold text-gray-900">2.4h</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <TrendIndicator trend={-0.5} />
              <span className="text-green-600 font-medium">-0.5h faster</span>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Performance Trends */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Activity className="h-5 w-5 text-blue-600" />
                Performance Trends
              </h3>
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm text-gray-600">6 Month Overview</span>
              </div>
            </div>
            <div className="h-80">
              {trendsQ.loading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <ReactApexChart 
                  options={lineChartOptions} 
                  series={lineChartSeries} 
                  type="line" 
                  height="100%" 
                />
              )}
            </div>
          </div>

          {/* Performance Distribution */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <PieChart className="h-5 w-5 text-green-600" />
                Performance Distribution
              </h3>
            </div>
            <div className="space-y-4">
              {[
                { label: 'Star Performers', count: distribution?.star || 0, color: 'bg-yellow-500', percentage: 15 },
                { label: 'High Performers', count: distribution?.high || 0, color: 'bg-green-500', percentage: 25 },
                { label: 'Solid Performers', count: distribution?.solid || 0, color: 'bg-blue-500', percentage: 35 },
                { label: 'Developing', count: distribution?.developing || 0, color: 'bg-orange-500', percentage: 20 },
                { label: 'Needs Improvement', count: distribution?.needsImprovement || 0, color: 'bg-red-500', percentage: 5 }
              ].map((item, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className={`h-3 w-3 rounded-full ${item.color}`}></div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-700">{item.label}</span>
                      <span className="font-medium">{item.count} ({item.percentage}%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                      <div 
                        className={`h-2 rounded-full ${item.color}`}
                        style={{ width: `${item.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Contributors Performance Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Users className="h-5 w-5 text-purple-600" />
                Contributors Performance
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">{filteredRankings.length} contributors</span>
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <RefreshCw className="h-4 w-4 text-gray-500" />
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rank</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contributor</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Performance</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Completion</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quality</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Timeliness</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trend</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredRankings.map((r, index) => (
                  <tr key={r.userId} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-900">#{r.rank}</span>
                        {r.rank <= 3 && <Star className="h-4 w-4 text-yellow-500" />}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full flex items-center justify-center text-white font-semibold">
                          {r.employeeName[0].toUpperCase()}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{r.employeeName}</div>
                          <div className="text-sm text-gray-500">{r.role || 'Contributor'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <ScoreBadge score={r.performanceScore} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-900">{r.completionRate}%</span>
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-green-500 h-2 rounded-full"
                            style={{ width: `${Math.min(r.completionRate, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`h-4 w-4 ${
                              i < Math.round(r.qualityRating) ? 'text-yellow-400 fill-current' : 'text-gray-300'
                            }`} 
                          />
                        ))}
                        <span className="text-sm text-gray-500 ml-1">{r.qualityRating.toFixed(1)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-900">{r.timeliness}%</span>
                        <TrendIndicator trend={r.growthTrend[r.growthTrend.length - 1] - r.growthTrend[0]} />
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-1">
                        {r.growthTrend.slice(-3).map((value, i) => (
                          <div key={i} className={`h-2 w-2 rounded-full ${
                            value > 0 ? 'bg-green-500' : value < 0 ? 'bg-red-500' : 'bg-gray-400'
                          }`} />
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => setSelectedMember(r.userId)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors" title="Send Feedback">
                          <MessageSquare className="h-4 w-4" />
                        </button>
                        <button className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors" title="Settings">
                          <Settings className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* AI Insights and Recommendations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          {/* AI Insights */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
              <Brain className="h-5 w-5 text-purple-600" />
              AI Insights
            </h3>
            {aiQ.loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">Performance Patterns</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Team shows consistent improvement in task completion</li>
                    <li>• Quality scores trending upward over the last quarter</li>
                    <li>• Collaboration metrics exceed industry benchmarks</li>
                  </ul>
                </div>
                <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-lg">
                  <h4 className="font-medium text-green-900 mb-2">Recommendations</h4>
                  <ul className="text-sm text-green-800 space-y-1">
                    <li>• Focus on skill development for junior contributors</li>
                    <li>• Implement peer mentoring program</li>
                    <li>• Consider cross-training opportunities</li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Project Analytics */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
              <Target className="h-5 w-5 text-orange-600" />
              Project Analytics
            </h3>
            <div className="space-y-4">
              {projects.slice(0, 5).map((project, index) => (
                <div key={project._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-semibold">
                      {project.name[0].toUpperCase()}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{project.name}</div>
                      <div className="text-sm text-gray-500">{project.status}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900">
                      {Math.floor(Math.random() * 40) + 60}% Complete
                    </div>
                    <div className="text-xs text-gray-500">
                      {Math.floor(Math.random() * 10) + 5} days remaining
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
