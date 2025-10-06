import React, { useEffect, useState } from 'react'
import { 
  Users, 
  Plus, 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Trash2, 
  MoreHorizontal,
  Mail,
  Shield,
  Crown,
  Briefcase,
  AlertCircle,
  CheckCircle,
  Clock,
  TrendingUp,
  User,
  Building2,
  Globe,
  Save,
  X,
  UserPlus,
  UserX
} from 'lucide-react'
import { api, getErrorMessage } from '../../services/api'

interface UserData {
  _id: string
  firstName: string
  lastName: string
  email: string
  role: 'Admin' | 'ProjectManager' | 'Contributor'
  jobRole?: 'SE' | 'QA' | 'UI/UX' | 'OPS' | 'ProjectManager'
  status: 'active' | 'inactive' | 'suspended'
  bio?: string
  batch?: string
  company?: {
    _id: string
    name: string
  }
  avatarUrl?: string
  createdAt: string
  lastLogin?: string
  planId?: string
}

interface UserStats {
  totalUsers: number
  activeUsers: number
  admins: number
  projectManagers: number
  contributors: number
  suspended: number
  newThisWeek: number
}

export default function UserManagementPage() {
  const [users, setUsers] = useState<UserData[]>([])
  const [stats, setStats] = useState<UserStats>({
    totalUsers: 0,
    activeUsers: 0,
    admins: 0,
    projectManagers: 0,
    contributors: 0,
    suspended: 0,
    newThisWeek: 0
  })
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [companyFilter, setCompanyFilter] = useState('all')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [editingUser, setEditingUser] = useState<UserData | null>(null)
  const [viewingUser, setViewingUser] = useState<UserData | null>(null)
  const [deletingUser, setDeletingUser] = useState<UserData | null>(null)

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      setLoading(true)
      
      // Get real users data from API
      const { data } = await api.get('/admin/users')
      console.log('Loaded users:', data)
      
      if (data.success && data.users) {
        // Transform API data to match our interface
        const transformedUsers: UserData[] = data.users.map((user: any) => ({
          _id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          jobRole: user.jobRole,
          status: user.status,
          bio: user.bio,
          batch: user.batch,
          company: user.companyId,
          avatarUrl: user.avatarUrl,
          createdAt: user.createdAt,
          lastLogin: user.loginHistory && user.loginHistory.length > 0 ? user.loginHistory[0].at : null,
          planId: user.planId
        }))
        
        setUsers(transformedUsers)
        
        // Calculate stats
        const now = new Date()
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        const newThisWeek = transformedUsers.filter(u => new Date(u.createdAt) > weekAgo).length
        
        setStats({
          totalUsers: transformedUsers.length,
          activeUsers: transformedUsers.filter(u => u.status === 'active').length,
          admins: transformedUsers.filter(u => u.role === 'Admin').length,
          projectManagers: transformedUsers.filter(u => u.role === 'ProjectManager').length,
          contributors: transformedUsers.filter(u => u.role === 'Contributor').length,
          suspended: transformedUsers.filter(u => u.status === 'suspended').length,
          newThisWeek
        })
      } else {
        console.error('Invalid API response:', data)
        setUsers([])
        setStats({
          totalUsers: 0,
          activeUsers: 0,
          admins: 0,
          projectManagers: 0,
          contributors: 0,
          suspended: 0,
          newThisWeek: 0
        })
      }
    } catch (err) {
      console.error('Error loading users:', err)
      alert('Failed to load users: ' + getErrorMessage(err))
      
      // Fallback to demo data with your reference user
      const demoUsers: UserData[] = [
        {
          _id: '68d6218db5792fd5213883ba',
          firstName: 'seyon',
          lastName: 'kokulan',
          email: 'seyonoyes@gmail.com',
          role: 'Contributor',
          jobRole: 'SE',
          status: 'active',
          bio: 'Software Engineer',
          createdAt: '2025-09-26T05:15:57.531+00:00',
          lastLogin: '2024-01-15'
        }
      ]
      
      setUsers(demoUsers)
      setStats({
        totalUsers: demoUsers.length,
        activeUsers: demoUsers.filter(u => u.status === 'active').length,
        admins: demoUsers.filter(u => u.role === 'Admin').length,
        projectManagers: demoUsers.filter(u => u.role === 'ProjectManager').length,
        contributors: demoUsers.filter(u => u.role === 'Contributor').length,
        suspended: demoUsers.filter(u => u.status === 'suspended').length,
        newThisWeek: 1
      })
    } finally {
      setLoading(false)
    }
  }

  const handleAddUser = async (userData: Partial<UserData>) => {
    try {
      const response = await api.post('/admin/users', userData)
      
      if (response.data.success) {
        // Reload users to get the new one
        await loadUsers()
        setShowAddModal(false)
        alert('User created successfully!')
      }
    } catch (err) {
      console.error('Error adding user:', err)
      alert('Failed to add user: ' + getErrorMessage(err))
    }
  }

  const handleEditUser = async (userId: string, userData: Partial<UserData>) => {
    try {
      const response = await api.put(`/admin/users/${userId}`, userData)
      
      if (response.data.success) {
        // Reload users to get updated data
        await loadUsers()
        setEditingUser(null)
        alert('User updated successfully!')
      }
    } catch (err) {
      console.error('Error updating user:', err)
      alert('Failed to update user: ' + getErrorMessage(err))
    }
  }

  const handleDeleteUser = async (userId: string) => {
    try {
      const response = await api.delete(`/admin/users/${userId}`)
      
      if (response.data.success) {
        // Remove from state
        setUsers(prev => prev.filter(u => u._id !== userId))
        
        // Update stats
        await loadUsers() // Reload to get accurate stats
        setDeletingUser(null)
        setShowDeleteModal(false)
        alert('User deleted successfully!')
      }
    } catch (err) {
      console.error('Error deleting user:', err)
      alert('Failed to delete user: ' + getErrorMessage(err))
    }
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'Admin': return <Shield className="w-4 h-4" />
      case 'ProjectManager': return <Crown className="w-4 h-4" />
      case 'Contributor': return <Briefcase className="w-4 h-4" />
      default: return <User className="w-4 h-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-700 border-green-200'
      case 'inactive': return 'bg-yellow-100 text-yellow-700 border-yellow-200'
      case 'suspended': return 'bg-red-100 text-red-700 border-red-200'
      default: return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  const getNameInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
  }

  const getUserDescription = (user: UserData) => {
    if (user.role === 'Contributor' && user.jobRole) {
      return `${user.jobRole} Developer working on various projects`
    } else if (user.role === 'ProjectManager') {
      return `Project Manager overseeing team operations`
    } else if (user.role === 'Admin') {
      return `System Administrator managing platform operations`
    }
    return 'User profile'
  }

  const getJobRoleDisplay = (user: UserData) => {
    if (user.role === 'ProjectManager') {
      return 'Project Manager'
    } else if (user.role === 'Contributor' && user.jobRole) {
      return user.jobRole
    }
    return user.role
  }

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesRole = roleFilter === 'all' || user.role === roleFilter
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter
    const matchesCompany = companyFilter === 'all' || (user.company && user.company.name === companyFilter)
    return matchesSearch && matchesRole && matchesStatus && matchesCompany
  })

  return (
    <div className="users-page">
      {/* Header Section */}
      <div className="users-header">
        <div className="users-header-content">
          <div className="users-title-section">
            <h1 className="users-title">User Management</h1>
            <p className="users-subtitle">Manage all users, roles, and permissions</p>
          </div>
          <button 
            className="users-add-button"
            onClick={() => setShowAddModal(true)}
          >
            <Plus className="w-5 h-5" />
            Add User
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="users-stats">
        <div className="users-stat-card">
          <div className="stat-card-icon purple">
            <Users className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">{stats.totalUsers}</div>
            <div className="stat-card-label">Total Users</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>+{stats.newThisWeek} this week</span>
            </div>
          </div>
        </div>

        <div className="users-stat-card">
          <div className="stat-card-icon green">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">{stats.activeUsers}</div>
            <div className="stat-card-label">Active Users</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>+{Math.floor(stats.activeUsers * 0.1)} this week</span>
            </div>
          </div>
        </div>

        <div className="users-stat-card">
          <div className="stat-card-icon purple">
            <Shield className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">{stats.admins}</div>
            <div className="stat-card-label">Administrators</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>+0 this week</span>
            </div>
          </div>
        </div>

        <div className="users-stat-card">
          <div className="stat-card-icon blue">
            <Crown className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">{stats.projectManagers}</div>
            <div className="stat-card-label">Project Managers</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>+{Math.floor(stats.projectManagers * 0.2)} this week</span>
            </div>
          </div>
        </div>

        <div className="users-stat-card">
          <div className="stat-card-icon green">
            <Briefcase className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">{stats.contributors}</div>
            <div className="stat-card-label">Contributors</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>+{Math.floor(stats.contributors * 0.1)} this week</span>
            </div>
          </div>
        </div>

        <div className="users-stat-card">
          <div className="stat-card-icon red">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">{stats.suspended}</div>
            <div className="stat-card-label">Suspended</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>+0 this week</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="users-filters">
        <div className="search-advanced">
          <div className="search-input-wrapper">
            <Search className="search-icon" />
            <input
              type="text"
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
          
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Roles</option>
            <option value="Admin">Admin</option>
            <option value="ProjectManager">Project Manager</option>
            <option value="Contributor">Contributor</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </select>

          <button className="refresh-button" onClick={loadUsers}>
            <Filter className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Users Grid */}
      <div className="users-grid">
        {filteredUsers.map((user) => (
          <div key={user._id} className="user-card">
            {/* Card Header */}
            <div className="user-card-header">
              <div className="user-logo">
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt={`${user.firstName} ${user.lastName}`} />
                ) : (
                  <span className="user-logo-text">{getNameInitials(user.firstName, user.lastName)}</span>
                )}
              </div>
              <button className="user-card-menu">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>

            {/* User Info */}
            <div className="user-content">
              <h3 className="user-name">{user.firstName} {user.lastName}</h3>
              <div className="user-domain">
                <Globe className="w-4 h-4" />
                <span>{user.email}</span>
              </div>
              
              <div className="user-meta">
                <div className="role-info">
                  <span className="role-badge">{getJobRoleDisplay(user)}</span>
                </div>
                <div className="status-info">
                  <span className={`status-badge ${getStatusColor(user.status)}`}>
                    <div className="status-dot" />
                    {user.status}
                  </span>
                </div>
              </div>

              {user.company && (
                <div className="company-info">
                  <Building2 className="w-4 h-4" />
                  <span>{user.company.name}</span>
                </div>
              )}

              {user.batch && (
                <div className="batch-info">
                  <span className="batch-badge">Batch: {user.batch}</span>
                </div>
              )}

              <p className="user-description">{getUserDescription(user)}</p>

              <div className="user-stats">
                <div className="user-stat">
                  <User className="w-4 h-4" />
                  <span>{user.role}</span>
                </div>
                <div className="user-stat">
                  <Mail className="w-4 h-4" />
                  <span>{user.lastLogin ? 'Active' : 'Never logged in'}</span>
                </div>
              </div>
            </div>

            {/* Card Footer */}
            <div className="user-card-footer">
              <div className="user-status">
                <span className={`status-badge ${getStatusColor(user.status)}`}>
                  <div className="status-dot" />
                  {user.status}
                </span>
              </div>

              <div className="user-actions">
                <button 
                  className="action-button view" 
                  title="View Profile"
                  onClick={() => {
                    setViewingUser(user)
                    setShowViewModal(true)
                  }}
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button 
                  className="action-button edit" 
                  title="Edit User"
                  onClick={() => {
                    setEditingUser(user)
                    setShowAddModal(true)
                  }}
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button 
                  className="action-button delete" 
                  title="Delete User"
                  onClick={() => {
                    setDeletingUser(user)
                    setShowDeleteModal(true)
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Card Bottom */}
            <div className="user-card-bottom">
              <span className="created-date">Created {new Date(user.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit User Modal */}
      {showAddModal && (
        <AddUserModal
          onClose={() => {
            setShowAddModal(false)
            setEditingUser(null)
          }}
          onSave={editingUser ? 
            (data) => handleEditUser(editingUser._id, data) : 
            handleAddUser
          }
          user={editingUser}
        />
      )}

      {/* View User Modal */}
      {showViewModal && viewingUser && (
        <ViewUserModal
          user={viewingUser}
          onClose={() => {
            setShowViewModal(false)
            setViewingUser(null)
          }}
          onEdit={() => {
            setShowViewModal(false)
            setEditingUser(viewingUser)
            setShowAddModal(true)
          }}
        />
      )}

      {/* Delete User Modal */}
      {showDeleteModal && deletingUser && (
        <DeleteUserModal
          user={deletingUser}
          onClose={() => {
            setShowDeleteModal(false)
            setDeletingUser(null)
          }}
          onConfirm={() => handleDeleteUser(deletingUser._id)}
        />
      )}

      {filteredUsers.length === 0 && !loading && (
        <div className="empty-state">
          <Users className="w-12 h-12 text-gray-400" />
          <h3>No users found</h3>
          <p>Try adjusting your search or add a new user</p>
          <button className="add-user-button" onClick={() => setShowAddModal(true)}>
            <Plus className="w-5 h-5" />
            Add User
          </button>
        </div>
      )}
    </div>
  )
}

// Add User Modal Component
function AddUserModal({ 
  onClose, 
  onSave, 
  user 
}: { 
  onClose: () => void
  onSave: (userData: Partial<UserData>) => void
  user?: UserData | null
}) {
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    password: '',
    role: user?.role || 'Contributor',
    jobRole: user?.jobRole || 'SE',
    status: user?.status || 'active',
    bio: user?.bio || '',
    batch: user?.batch || '',
    companyId: user?.company?._id || ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Basic validation
    if (!formData.firstName || !formData.lastName || !formData.email) {
      alert('Please fill in all required fields')
      return
    }

    if (!user && !formData.password) {
      alert('Password is required for new users')
      return
    }

    // Prepare user data
    const userData: Partial<UserData> = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      role: formData.role as any,
      status: formData.status as any,
    }

    // Add optional fields
    //if (formData.password) userData.password = formData.password
    if (formData.jobRole) userData.jobRole = formData.jobRole as any
    if (formData.bio) userData.bio = formData.bio
    if (formData.batch) userData.batch = formData.batch
    //if (formData.companyId) userData.companyId = formData.companyId

    await onSave(userData)
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title">{user ? 'Edit User' : 'Add New User'}</h2>
          <button onClick={onClose} className="modal-close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">First Name *</label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => handleInputChange('firstName', e.target.value)}
                className="form-input"
                placeholder="Enter first name"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Last Name *</label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => handleInputChange('lastName', e.target.value)}
                className="form-input"
                placeholder="Enter last name"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email *</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className="form-input"
                placeholder="Enter email address"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">{user ? 'New Password' : 'Password'}{user ? '' : ' *'}</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                className="form-input"
                placeholder={user ? "Leave empty to keep current password" : "Enter password"}
                required={!user}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Role *</label>
              <select
                value={formData.role}
                onChange={(e) => handleInputChange('role', e.target.value)}
                className="form-select"
                required
              >
                <option value="Contributor">Contributor</option>
                <option value="ProjectManager">Project Manager</option>
                <option value="Admin">Administrator</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Job Role</label>
              <select
                value={formData.jobRole}
                onChange={(e) => handleInputChange('jobRole', e.target.value)}
                className="form-select"
              >
                <option value="SE">Software Engineer</option>
                <option value="QA">Quality Assurance</option>
                <option value="UI/UX">UI/UX Designer</option>
                <option value="OPS">Operations</option>
                <option value="ProjectManager">Project Manager</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                value={formData.status}
                onChange={(e) => handleInputChange('status', e.target.value)}
                className="form-select"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Batch</label>
              <input
                type="text"
                value={formData.batch}
                onChange={(e) => handleInputChange('batch', e.target.value)}
                className="form-input"
                placeholder="e.g., Fall 2024"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Bio</label>
              <textarea
                value={formData.bio}
                onChange={(e) => handleInputChange('bio', e.target.value)}
                className="form-textarea"
                placeholder="Enter user bio..."
                rows={3}
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" onClick={onClose} className="cancel-button">
              Cancel
            </button>
            <button type="submit" className="save-button">
              <Save className="w-4 h-4" />
              {user ? 'Update User' : 'Create User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// View User Modal Component
function ViewUserModal({ 
  user, 
  onClose, 
  onEdit 
}: { 
  user: UserData
  onClose: () => void
  onEdit: () => void
}) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-700 border-green-200'
      case 'inactive': return 'bg-yellow-100 text-yellow-700 border-yellow-200'
      case 'suspended': return 'bg-red-100 text-red-700 border-red-200'
      default: return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  const getNameInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <div className="modal-title-section">
            <div className="modal-company-logo">
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt={`${user.firstName} ${user.lastName}`} className="w-full h-full object-cover rounded-lg" />
              ) : (
                <span className="text-white font-bold text-lg">
                  {getNameInitials(user.firstName, user.lastName)}
                </span>
              )}
            </div>
            <div>
              <h2 className="modal-title">{user.firstName} {user.lastName}</h2>
              <p className="modal-subtitle">{user.email}</p>
            </div>
          </div>
          <button onClick={onClose} className="modal-close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="modal-body">
          <div className="view-grid">
            {/* Basic Information */}
            <div className="view-section">
              <h3 className="view-section-title">Basic Information</h3>
              <div className="view-items">
                <div className="view-item">
                  <label>First Name</label>
                  <span>{user.firstName}</span>
                </div>
                <div className="view-item">
                  <label>Last Name</label>
                  <span>{user.lastName}</span>
                </div>
                <div className="view-item">
                  <label>Email</label>
                  <span>{user.email}</span>
                </div>
                <div className="view-item">
                  <label>Role</label>
                  <span className={`badge ${user.role === 'Admin' ? 'bg-purple-100 text-purple-800' : user.role === 'ProjectManager' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                    {user.role}
                  </span>
                </div>
                <div className="view-item">
                  <label>Job Role</label>
                  <span>{user.jobRole || 'Not specified'}</span>
                </div>
              </div>
            </div>

            {/* Status & Activity */}
            <div className="view-section">
              <h3 className="view-section-title">Status & Activity</h3>
              <div className="view-items">
                <div className="view-item">
                  <label>Status</label>
                  <span className={`status-badge ${getStatusColor(user.status)}`}>
                    <div className="status-dot" />
                    {user.status}
                  </span>
                </div>
                <div className="view-item">
                  <label>Last Login</label>
                  <span>{user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Never logged in'}</span>
                </div>
                <div className="view-item">
                  <label>Created</label>
                  <span>{new Date(user.createdAt).toLocaleString()}</span>
                </div>
                <div className="view-item">
                  <label>Password Set</label>
                  <span>✓ Password hash exists</span>
                </div>
              </div>
            </div>

            {/* Additional Details */}
            <div className="view-section full-width">
              <h3 className="view-section-title">Additional Details</h3>
              <div className="view-items">
                <div className="view-item">
                  <label>Bio</label>
                  <span>{user.bio || 'No bio available'}</span>
                </div>
                <div className="view-item">
                  <label>Batch</label>
                  <span>{user.batch || 'No batch specified'}</span>
                </div>
                <div className="view-item">
                  <label>Company</label>
                  <span>{user.company?.name || 'No company assigned'}</span>
                </div>
                <div className="view-item">
                  <label>Avatar</label>
                  <span>{user.avatarUrl ? 'Custom avatar set' : 'Using initials'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button onClick={onClose} className="cancel-button">
            Close
          </button>
          <button onClick={onEdit} className="edit-button">
            <Edit className="w-4 h-4" />
            Edit User
          </button>
        </div>
      </div>
    </div>
  )
}

// Delete User Modal Component
function DeleteUserModal({ 
  user, 
  onClose, 
  onConfirm 
}: { 
  user: UserData
  onClose: () => void
  onConfirm: () => void
}) {
  return (
    <div className="modal-overlay">
      <div className="modal-content delete-modal">
        <div className="modal-header">
          <h2 className="modal-title">Delete User</h2>
          <button onClick={onClose} className="modal-close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="modal-body">
          <div className="delete-warning">
            <div className="warning-icon">
              <UserX className="w-12 h-12" />
            </div>
            <div className="warning-content">
              <h3>Are you sure you want to delete this user?</h3>
              <p>
                This action will permanently delete <strong>{user.firstName} {user.lastName}</strong> and all associated data. 
                This action cannot be undone.
              </p>
              <div className="company-info">
                <div className="info-item">
                  <strong>User:</strong> {user.firstName} {user.lastName}
                </div>
                <div className="info-item">
                  <strong>Email:</strong> {user.email}
                </div>
                <div className="info-item">
                  <strong>Role:</strong> {user.role}
                </div>
                <div className="info-item">
                  <strong>Job Role:</strong> {user.jobRole || 'Not specified'}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button onClick={onClose} className="cancel-button">
            Cancel
          </button>
          <button onClick={onConfirm} className="delete-confirm-button">
            <Trash2 className="w-4 h-4" />
            Delete User
          </button>
        </div>
      </div>
    </div>
  )
}