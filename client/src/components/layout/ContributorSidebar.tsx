import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  CheckSquare, 
  FolderOpen,
  Users, 
  Clock,
  Target,
  BarChart3, 
  User, 
  MessageSquare, 
  FileText,
  Settings,
  Calendar
} from 'lucide-react'
import { useAuth } from '../../state/AuthContext'

export default function ContributorSidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()
  const { user } = useAuth()
  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/')

  const toggleSidebar = () => {
    setCollapsed(!collapsed)
  }

  const contributorNavItems = [
    {
      to: '/contributor',
      label: 'Dashboard',
      icon: LayoutDashboard,
      description: 'Overview of your tasks and projects'
    },
    {
      to: '/contributor/projects',
      label: 'My Projects',
      icon: FolderOpen,
      description: 'Projects you are contributing to'
    },
    {
      to: '/contributor/tasks',
      label: 'My Tasks',
      icon: CheckSquare,
      description: 'View and manage assigned tasks'
    },
    {
      to: '/contributor/timesheet',
      label: 'Timesheet',
      icon: Clock,
      description: 'Track your work hours'
    },
    {
      to: '/contributor/kpis',
      label: 'My KPIs',
      icon: Target,
      description: 'View your performance metrics'
    },
    {
      to: '/contributor/schedule',
      label: 'Schedule',
      icon: Calendar,
      description: 'View your upcoming deadlines'
    },
    {
      to: '/contributor/team',
      label: 'Team Members',
      icon: Users,
      description: 'View team members'
    },
    {
      to: '/contributor/analytics',
      label: 'My Analytics',
      icon: BarChart3,
      description: 'Your performance analytics'
    }
  ]

  const profileItems = [
    {
      to: '/contributor/profile',
      label: 'Profile',
      icon: User,
      description: 'Manage your profile'
    },
    {
      to: '/contributor/feedback/submit',
      label: 'Submit Feedback',
      icon: MessageSquare,
      description: 'Share your feedback'
    },
    {
      to: '/contributor/feedback/my-feedback',
      label: 'My Feedback',
      icon: FileText,
      description: 'View your feedback'
    },
    {
      to: '/contributor/settings',
      label: 'Settings',
      icon: Settings,
      description: 'Personal settings'
    }
  ]

  return (
    <aside className={`contributor-sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="contributor-sidebar-header">
        <button 
          className="contributor-toggle-btn" 
          onClick={toggleSidebar}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <div className={`hamburger ${collapsed ? 'open' : ''}`}>
            <span></span>
            <span></span>
            <span></span>
          </div>
        </button>
      </div>

      <nav className="contributor-nav">
        <div className="contributor-nav-section">
          <h3 className="contributor-nav-title">Work</h3>
          {contributorNavItems.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`contributor-nav-item ${isActive(item.to) ? 'active' : ''}`}
                title={collapsed ? item.label : ''}
              >
                <Icon className="contributor-nav-icon" />
                {!collapsed && (
                  <div className="contributor-nav-content">
                    <span className="contributor-nav-label">{item.label}</span>
                    <span className="contributor-nav-description">{item.description}</span>
                  </div>
                )}
              </Link>
            )
          })}
        </div>

        <div className="contributor-nav-section">
          <h3 className="contributor-nav-title">Account</h3>
          {profileItems.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`contributor-nav-item ${isActive(item.to) ? 'active' : ''}`}
                title={collapsed ? item.label : ''}
              >
                <Icon className="contributor-nav-icon" />
                {!collapsed && (
                  <div className="contributor-nav-content">
                    <span className="contributor-nav-label">{item.label}</span>
                    <span className="contributor-nav-description">{item.description}</span>
                  </div>
                )}
              </Link>
            )
          })}
        </div>
      </nav>

      <div className="contributor-sidebar-footer">
        {!collapsed && (
          <div className="contributor-user-info">
            <div className="contributor-user-avatar">
              <User className="w-6 h-6" />
            </div>
            <div className="contributor-user-details">
              <span className="contributor-user-name">{user?.name || 'Contributor'}</span>
              <span className="contributor-user-role">{user?.jobRole || user?.role || 'Contributor'}</span>
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}
