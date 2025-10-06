import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Building2, 
  Users, 
  UserCheck, 
  BarChart3, 
  Settings,
  Shield,
  Briefcase,
  FileText,
  MessageSquare,
  Menu,
  ChevronLeft
} from 'lucide-react'

export default function AdminSidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()
  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/')

  const toggleSidebar = () => {
    setCollapsed(!collapsed)
  }

  const adminNavItems = [
    {
      to: '/admin',
      label: 'Dashboard',
      icon: LayoutDashboard,
      description: 'Admin overview and analytics'
    },
    {
      to: '/admin/companies',
      label: 'Companies',
      icon: Building2,
      description: 'Manage vendor companies'
    },
    {
      to: '/admin/users',
      label: 'User Management',
      icon: Users,
      description: 'Manage all users and roles'
    },
    {
      to: '/admin/project-managers',
      label: 'Project Managers',
      icon: UserCheck,
      description: 'Company project managers'
    },
    {
      to: '/admin/employees',
      label: 'Employees',
      icon: Briefcase,
      description: 'Company employees'
    },
    {
      to: '/admin/analytics',
      label: 'Analytics',
      icon: BarChart3,
      description: 'System analytics and reports'
    },
    {
      to: '/admin/plans',
      label: 'Plans',
      icon: FileText,
      description: 'Subscription plans'
    },
    {
      to: '/admin/feedback-issues',
      label: 'Feedback & Issues',
      icon: Shield,
      description: 'Feedback and issue management'
    },
    {
      to: '/admin/settings',
      label: 'Settings',
      icon: Settings,
      description: 'System settings'
    }
  ]

  return (
    <aside className={`admin-sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="admin-sidebar-header">
        {!collapsed ? (
          <div className="admin-sidebar-logo">
            <Shield className="w-6 h-6" />
            <span>Admin Panel</span>
          </div>
        ) : (
          <div className="admin-sidebar-logo">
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

      <nav className="admin-sidebar-nav">
        {adminNavItems.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={`admin-sidebar-nav-item ${isActive(item.to) ? 'active' : ''}`}
            title={collapsed ? item.label : undefined}
          >
            <item.icon className="admin-sidebar-icon" />
            {!collapsed && (
              <>
                <span>{item.label}</span>
                <div className="admin-sidebar-description">{item.description}</div>
              </>
            )}
          </Link>
        ))}
      </nav>

      {!collapsed && (
        <div className="admin-sidebar-footer">
          <div className="admin-version">Admin Portal v1.0</div>
        </div>
      )}
    </aside>
  )
}