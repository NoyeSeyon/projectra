import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  FolderOpen, 
  CheckSquare, 
  Users, 
  BarChart3, 
  User, 
  MessageSquare, 
  FileText,
  Settings,
  Shield,
  Briefcase,
  Menu,
  ChevronLeft
} from 'lucide-react'

export default function ProjectManagerSidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()
  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/')

  const toggleSidebar = () => {
    setCollapsed(!collapsed)
  }

  const pmNavItems = [
    {
      to: '/',
      label: 'Dashboard',
      icon: LayoutDashboard,
      description: 'Project overview and analytics'
    },
    {
      to: '/projects',
      label: 'Projects',
      icon: FolderOpen,
      description: 'Manage your projects'
    },
    {
      to: '/tasks',
      label: 'Tasks',
      icon: CheckSquare,
      description: 'View and manage tasks'
    },
    {
      to: '/members',
      label: 'Team Members',
      icon: Users,
      description: 'View team members'
    },
    {
      to: '/analytics',
      label: 'Analytics',
      icon: BarChart3,
      description: 'Performance analytics'
    },
    {
      to: '/profile',
      label: 'My Profile',
      icon: User,
      description: 'Manage your profile'
    },
    {
      to: '/feedback/submit',
      label: 'Submit Feedback',
      icon: MessageSquare,
      description: 'Share your feedback'
    },
    {
      to: '/feedback/my-feedback',
      label: 'My Feedback',
      icon: FileText,
      description: 'View your feedback'
    },
    {
      to: '/settings',
      label: 'Settings',
      icon: Settings,
      description: 'Project settings'
    }
  ]

  return (
    <aside className={`pm-sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="pm-sidebar-header">
        {!collapsed ? (
          <div className="pm-sidebar-logo">
            <Shield className="w-6 h-6" />
            <span>PM Panel</span>
          </div>
        ) : (
          <div className="pm-sidebar-logo">
            <Shield className="w-6 h-6" />
          </div>
        )}
        <button 
          onClick={toggleSidebar}
          className="absolute top-4 right-4 p-1 rounded-lg hover:bg-gray-100 transition-colors"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <Menu className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      <nav className="pm-sidebar-nav">
        {pmNavItems.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={`pm-sidebar-nav-item ${isActive(item.to) ? 'active' : ''}`}
            title={collapsed ? item.label : undefined}
          >
            <item.icon className="pm-sidebar-icon" />
            {!collapsed && (
              <>
                <span>{item.label}</span>
                <div className="pm-sidebar-description">{item.description}</div>
              </>
            )}
          </Link>
        ))}
      </nav>

      <div className="pm-sidebar-footer">
        <div className="pm-version">PM Portal v1.0</div>
      </div>
    </aside>
  )
}
