import React from 'react'
import { Link } from 'react-router-dom'
import { Search, Bell, LogOut, Zap } from 'lucide-react'
import { useAuth } from '../../state/AuthContext'

export default function ProjectManagerHeader() {
  const { user, logout } = useAuth()

  return (
    <header className="pm-header">
      <div className="pm-header-left">
        <Link to="/" className="pm-logo">
          <div className="pm-logo-icon">
            <Zap className="w-5 h-5" />
          </div>
          <span>PJ ProJectra PM Portal</span>
        </Link>
        <div className="pm-search-bar">
          <Search className="pm-search-icon" />
          <input
            type="text"
            placeholder="Search projects, tasks, members..."
            className="pm-search-input"
          />
        </div>
      </div>
      
      <div className="pm-header-right">
        <button className="pm-notifications" title="Notifications">
          <Bell className="w-5 h-5" />
        </button>
        
        <div className="pm-user-menu">
          <div className="pm-user-avatar">
            {user?.firstName?.[0] || user?.email?.[0] || 'U'}
          </div>
          <div className="pm-user-info">
            <div className="pm-user-name">
              {user?.firstName} {user?.lastName}
            </div>
            <div className="pm-user-role">Project Manager</div>
          </div>
        </div>
        
        <button onClick={logout} className="pm-logout">
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </header>
  )
}
