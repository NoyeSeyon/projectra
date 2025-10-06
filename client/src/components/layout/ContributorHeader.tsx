import React from 'react'
import { Link } from 'react-router-dom'
import { Search, Bell, LogOut, Code } from 'lucide-react'
import { useAuth } from '../../state/AuthContext'

export default function ContributorHeader() {
  const { user, logout } = useAuth()

  return (
    <header className="contributor-header">
      <div className="contributor-header-left">
        <Link to="/contributor" className="contributor-logo">
          <div className="contributor-logo-icon">
            <Code className="w-5 h-5" />
          </div>
          <span>Contributor Portal</span>
        </Link>
        <div className="contributor-search-bar">
          <Search className="contributor-search-icon" />
          <input
            type="text"
            placeholder="Search tasks, projects..."
            className="contributor-search-input"
          />
        </div>
      </div>
      
      <div className="contributor-header-right">
        <button className="contributor-notifications" title="Notifications">
          <Bell className="w-5 h-5" />
          <span className="contributor-notification-badge">3</span>
        </button>
        
        <div className="contributor-user-menu">
          <div className="contributor-user-info">
            <span className="contributor-user-name">{user?.firstName || user?.name || 'Contributor'}</span>
            <span className="contributor-user-role">{user?.jobRole || user?.role || 'Contributor'}</span>
          </div>
          <button 
            onClick={logout} 
            className="contributor-logout-btn"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  )
}
