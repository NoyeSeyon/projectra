import React from 'react'
import { Link } from 'react-router-dom'
import { Search, Bell, LogOut, Zap } from 'lucide-react'
import { useAuth } from '../../state/AuthContext'

export default function AdminHeader() {
  const { user, logout } = useAuth()

  return (
    <header className="admin-header">
      <div className="admin-header-left">
        <Link to="/admin" className="admin-logo">
          <div className="admin-logo-icon">
            <Zap className="w-5 h-5" />
          </div>
          <span>PJ ProJectra Admin Portal</span>
        </Link>
        <div className="admin-search-bar">
          <Search className="admin-search-icon" />
          <input
            type="text"
            placeholder="Search companies, users, projects..."
            className="admin-search-input"
          />
        </div>
      </div>
      
      <div className="admin-header-right">
        <button className="admin-notifications" title="Notifications">
          <Bell className="w-5 h-5" />
        </button>
        
        <div className="admin-user-menu">
          <div className="admin-user-avatar">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className="admin-user-info">
            <div className="admin-user-name">{user?.firstName} {user?.lastName}</div>
            <div className="admin-user-role">Administrator</div>
          </div>
          <button onClick={logout} className="admin-logout">
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  )
}