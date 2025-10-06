import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/state/AuthContext'
import { 
  Users, 
  FolderOpen, 
  CheckSquare, 
  BarChart3, 
  User, 
  MessageSquare, 
  FileText,
  Calendar,
  Clock,
  TrendingUp,
  Star,
  Bell,
  Settings,
  Plus,
  Eye,
  Target,
  Award,
  Zap,
  Activity,
  Globe,
  Briefcase,
  Home as HomeIcon,
  ArrowRight,
  Sparkles
} from 'lucide-react'

export default function Home() {
  const { user } = useAuth()
  const [stats, setStats] = useState({
    totalProjects: 0,
    activeTasks: 0,
    completedTasks: 0,
    teamMembers: 0
  })

  const displayName = (user as any)?.firstName
    ? `${(user as any).firstName} ${((user as any).lastName || '')}`.trim()
    : user?.name || user?.email || 'User'

  const isPM = user?.role === 'ProjectManager'
  const isAdmin = user?.role === 'Admin'

  // Mock stats - in real app, fetch from API
  useEffect(() => {
    setStats({
      totalProjects: 12,
      activeTasks: 8,
      completedTasks: 24,
      teamMembers: 15
    })
  }, [])

  const quickActions = [
    {
      title: isPM ? 'Team (View Only)' : 'Manage Members',
      description: 'View and manage team members',
      icon: Users,
      to: '/members',
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700'
    },
    {
      title: 'Projects',
      description: 'Manage your projects',
      icon: FolderOpen,
      to: '/projects',
      color: 'from-yellow-500 to-orange-500',
      bgColor: 'bg-yellow-50',
      textColor: 'text-yellow-700'
    },
    {
      title: 'Tasks',
      description: 'View and manage tasks',
      icon: CheckSquare,
      to: '/tasks',
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700'
    },
    {
      title: 'Performance Analytics',
      description: 'Track team performance',
      icon: BarChart3,
      to: '/analytics',
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-700'
    },
    {
      title: 'My Profile',
      description: 'Manage your profile',
      icon: User,
      to: '/profile',
      color: 'from-indigo-500 to-indigo-600',
      bgColor: 'bg-indigo-50',
      textColor: 'text-indigo-700'
    },
    {
      title: 'Submit Feedback',
      description: 'Share your feedback',
      icon: MessageSquare,
      to: '/feedback/submit',
      color: 'from-pink-500 to-pink-600',
      bgColor: 'bg-pink-50',
      textColor: 'text-pink-700'
    },
    {
      title: 'My Feedback',
      description: 'View your feedback',
      icon: FileText,
      to: '/feedback/my-feedback',
      color: 'from-teal-500 to-teal-600',
      bgColor: 'bg-teal-50',
      textColor: 'text-teal-700'
    }
  ]

  const recentActivities = [
    { id: 1, action: 'Created project "Website Redesign"', time: '2 hours ago', type: 'project' },
    { id: 2, action: 'Completed task "Update navigation"', time: '4 hours ago', type: 'task' },
    { id: 3, action: 'Added new team member', time: '1 day ago', type: 'team' },
    { id: 4, action: 'Updated project status', time: '2 days ago', type: 'project' }
  ]

  return (
    <div>
      {/* Welcome Header */}
      <div className="pm-card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '2rem', fontWeight: '700', color: '#1e293b' }}>
              Welcome back, <span style={{ color: '#10b981' }}>{displayName}</span>!
            </h1>
            <p style={{ margin: '0', color: '#64748b' }}>
              Quick overview and navigation to manage your work efficiently.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ textAlign: 'right' }}>
              <p style={{ margin: '0', fontSize: '0.875rem', color: '#6b7280' }}>Today</p>
              <p style={{ margin: '0', fontSize: '1.5rem', fontWeight: '700', color: '#1f2937' }}>
                {new Date().toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </p>
            </div>
            <div style={{ 
              width: '4rem', 
              height: '4rem', 
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', 
              borderRadius: '50%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center' 
            }}>
              <HomeIcon style={{ width: '2rem', height: '2rem', color: 'white' }} />
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="pm-stats">
        <div className="pm-stat-card">
          <div className="pm-stat-icon pm-stat-icon-blue">
            <FolderOpen className="w-6 h-6" />
          </div>
          <div className="pm-stat-number">{stats.totalProjects}</div>
          <div className="pm-stat-label">Total Projects</div>
          <div className="pm-stat-change positive">
            <TrendingUp className="w-4 h-4" style={{ display: 'inline', marginRight: '0.25rem' }} />
            +2 this week
          </div>
        </div>

        <div className="pm-stat-card">
          <div className="pm-stat-icon pm-stat-icon-yellow">
            <Clock className="w-6 h-6" />
          </div>
          <div className="pm-stat-number">{stats.activeTasks}</div>
          <div className="pm-stat-label">Active Tasks</div>
          <div className="pm-stat-change positive">
            <Activity className="w-4 h-4" style={{ display: 'inline', marginRight: '0.25rem' }} />
            In progress
          </div>
        </div>

        <div className="pm-stat-card">
          <div className="pm-stat-icon pm-stat-icon-green">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div className="pm-stat-number">{stats.completedTasks}</div>
          <div className="pm-stat-label">Completed</div>
          <div className="pm-stat-change positive">
            <Award className="w-4 h-4" style={{ display: 'inline', marginRight: '0.25rem' }} />
            Great work!
          </div>
        </div>

        <div className="pm-stat-card">
          <div className="pm-stat-icon pm-stat-icon-purple">
            <Users className="w-6 h-6" />
          </div>
          <div className="pm-stat-number">{stats.teamMembers}</div>
          <div className="pm-stat-label">Team Members</div>
          <div className="pm-stat-change positive">
            <Zap className="w-4 h-4" style={{ display: 'inline', marginRight: '0.25rem' }} />
            Active team
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="pm-card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <h2 style={{ margin: '0', fontSize: '1.5rem', fontWeight: '600', color: '#1e293b' }}>Quick Actions</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: '#6b7280' }}>
            <Sparkles className="w-4 h-4" />
            <span>Jump to your tools</span>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {quickActions.map((action, index) => (
            <Link
              key={index}
              to={action.to}
              style={{
                display: 'block',
                background: 'white',
                borderRadius: '12px',
                padding: '1.5rem',
                border: '1px solid #e5e7eb',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                textDecoration: 'none',
                transition: 'all 0.2s',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)'
                e.currentTarget.style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                <div style={{
                  width: '3rem',
                  height: '3rem',
                  background: action.bgColor,
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <action.icon style={{ width: '1.5rem', height: '1.5rem', color: action.textColor }} />
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem', fontWeight: '600', color: '#1f2937' }}>
                    {action.title}
                  </h3>
                  <p style={{ margin: '0 0 1rem 0', fontSize: '0.875rem', color: '#6b7280' }}>{action.description}</p>
                  <div style={{ display: 'flex', alignItems: 'center', fontSize: '0.875rem', color: '#10b981' }}>
                    <span>Open</span>
                    <ArrowRight style={{ width: '1rem', height: '1rem', marginLeft: '0.25rem' }} />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Activity & Quick Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
        <div className="pm-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: '0', fontSize: '1.25rem', fontWeight: '600', color: '#1f2937' }}>Recent Activity</h3>
            <Bell className="w-5 h-5" style={{ color: '#9ca3af' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {recentActivities.map((activity) => (
              <div key={activity.id} style={{ 
                display: 'flex', 
                alignItems: 'flex-start', 
                gap: '0.75rem', 
                padding: '0.75rem', 
                borderRadius: '8px',
                transition: 'background-color 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <div style={{
                  width: '2rem',
                  height: '2rem',
                  background: '#dbeafe',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  {activity.type === 'project' && <FolderOpen className="w-4 h-4" style={{ color: '#2563eb' }} />}
                  {activity.type === 'task' && <CheckSquare className="w-4 h-4" style={{ color: '#16a34a' }} />}
                  {activity.type === 'team' && <Users className="w-4 h-4" style={{ color: '#9333ea' }} />}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: '0 0 0.25rem 0', fontSize: '0.875rem', fontWeight: '500', color: '#1f2937' }}>
                    {activity.action}
                  </p>
                  <p style={{ margin: '0', fontSize: '0.75rem', color: '#6b7280' }}>{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pm-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: '0', fontSize: '1.25rem', fontWeight: '600', color: '#1f2937' }}>Quick Stats</h3>
            <Target className="w-5 h-5" style={{ color: '#9ca3af' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between', 
              padding: '1rem', 
              background: '#dbeafe', 
              borderRadius: '8px' 
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  width: '2.5rem',
                  height: '2.5rem',
                  background: '#bfdbfe',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Calendar className="w-5 h-5" style={{ color: '#2563eb' }} />
                </div>
                <div>
                  <p style={{ margin: '0', fontWeight: '500', color: '#1f2937' }}>This Week</p>
                  <p style={{ margin: '0', fontSize: '0.875rem', color: '#6b7280' }}>Tasks completed</p>
                </div>
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#2563eb' }}>12</div>
            </div>

            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between', 
              padding: '1rem', 
              background: '#dcfce7', 
              borderRadius: '8px' 
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  width: '2.5rem',
                  height: '2.5rem',
                  background: '#bbf7d0',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <TrendingUp className="w-5 h-5" style={{ color: '#16a34a' }} />
                </div>
                <div>
                  <p style={{ margin: '0', fontWeight: '500', color: '#1f2937' }}>Productivity</p>
                  <p style={{ margin: '0', fontSize: '0.875rem', color: '#6b7280' }}>This month</p>
                </div>
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#16a34a' }}>+15%</div>
            </div>

            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between', 
              padding: '1rem', 
              background: '#f3e8ff', 
              borderRadius: '8px' 
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  width: '2.5rem',
                  height: '2.5rem',
                  background: '#e9d5ff',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Star className="w-5 h-5" style={{ color: '#9333ea' }} />
                </div>
                <div>
                  <p style={{ margin: '0', fontWeight: '500', color: '#1f2937' }}>Team Rating</p>
                  <p style={{ margin: '0', fontSize: '0.875rem', color: '#6b7280' }}>Average score</p>
                </div>
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#9333ea' }}>4.8</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
