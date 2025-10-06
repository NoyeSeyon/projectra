import React, { useEffect, useState } from 'react'
import { 
  Crown, 
  Plus, 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Trash2, 
  MoreHorizontal,
  Mail,
  Shield,
  AlertCircle,
  CheckCircle,
  TrendingUp,
  User,
  Building2,
  Globe,
  Save,
  X,
  UserPlus,
  UserX,
  Calendar,
  Briefcase
} from 'lucide-react'
import { api, getErrorMessage } from '../../services/api'

interface ProjectManagerData {
  _id: string
  firstName: string
  lastName: string
  email: string
  role: 'ProjectManager'
  jobRole: 'ProjectManager'
  status: 'active' | 'inactive' | 'suspended'
  bio?: string
  batch?: string
  company?: {
    _id: string
    name: string
  }
  companyId?: string
  avatarUrl?: string
  createdAt: string
  lastLogin?: string
  planId?: string
  password?: string
}

interface PMStats {
  totalPMs: number
  activePMs: number
  assignedPMs: number
  withoutCompanies: number
  newThisWeek: number
}

interface CompanyData {
  _id: string
  name: string
  domain: string
  industryType: string
  size: string
  collaborationStatus: string
  hasPM?: boolean
}

export default function ProjectManagersPage() {
  const [projectManagers, setProjectManagers] = useState<ProjectManagerData[]>([])
  const [companies, setCompanies] = useState<CompanyData[]>([])
  const [stats, setStats] = useState<PMStats>({
    totalPMs: 0,
    activePMs: 0,
    assignedPMs: 0,
    withoutCompanies: 0,
    newThisWeek: 0
  })
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [companyFilter, setCompanyFilter] = useState('all')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [editingPM, setEditingPM] = useState<ProjectManagerData | null>(null)
  const [viewingPM, setViewingPM] = useState<ProjectManagerData | null>(null)
  const [deletingPM, setDeletingPM] = useState<ProjectManagerData | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      
      // Load both PMs and Companies
      const [pmResponse, companiesResponse] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/vendors')
      ])

      console.log('PM Response:', pmResponse.data)
      console.log('Companies Response:', companiesResponse.data)

      // Get only users with ProjectManager role
      const allUsers = pmResponse.data.users || []
      const pms = allUsers.filter((user: any) => user.role === 'ProjectManager')

      // Get companies data
      const companiesData = companiesResponse.data.vendors || []

      // Transform PM data
      const transformedPMs: ProjectManagerData[] = pms.map((pm: any) => ({
        _id: pm._id,
        firstName: pm.firstName,
        lastName: pm.lastName,
        email: pm.email,
        role: pm.role,
        jobRole: pm.jobRole || 'ProjectManager',
        status: pm.status,
        bio: pm.bio,
        batch: pm.batch,
        company: pm.companyId,
        companyId: pm.companyId?._id || pm.companyId,
        avatarUrl: pm.avatarUrl,
        createdAt: pm.createdAt,
        lastLogin: pm.loginHistory && pm.loginHistory.length > 0 ? pm.loginHistory[0].at : null,
        planId: pm.planId
      }))

      // Transform companies data
      const transformedCompanies: CompanyData[] = companiesData.map((company: any) => ({
        _id: company._id,
        name: company.name,
        domain: company.domain,
        industryType: company.industryType,
        size: company.size,
        collaborationStatus: company.collaborationStatus,
        hasPM: transformedPMs.some(pm => pm.companyId === company._id)
      }))

      setProjectManagers(transformedPMs)
      setCompanies(transformedCompanies)
      
      // Calculate stats
      const now = new Date()
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      const newThisWeek = transformedPMs.filter(pm => new Date(pm.createdAt) > weekAgo).length

      setStats({
        totalPMs: transformedPMs.length,
        activePMs: transformedPMs.filter(pm => pm.status === 'active').length,
        assignedPMs: transformedPMs.filter(pm => pm.companyId).length,
        withoutCompanies: transformedPMs.filter(pm => !pm.companyId).length,
        newThisWeek
      })
    } catch (err) {
      console.error('Error loading data:', err)
      alert('Failed to load data: ' + getErrorMessage(err))
      
      // Fallback to empty data
      setProjectManagers([])
      setCompanies([])
      setStats({
        totalPMs: 0,
        activePMs: 0,
        assignedPMs: 0,
        withoutCompanies: 0,
        newThisWeek: 0
      })
    } finally {
      setLoading(false)
    }
  }

  const handleAddPM = async (pmData: Partial<ProjectManagerData>) => {
    try {
      // Always set role to ProjectManager and jobRole to ProjectManager
      const pmToCreate = {
        ...pmData,
        role: 'ProjectManager',
        jobRole: 'ProjectManager'
      }

      console.log('Creating PM with data:', pmToCreate)

      const response = await api.post('/admin/users', pmToCreate)
      
      if (response.data.success) {
        await loadData() // Reload data to get updated info
        setShowAddModal(false)
        alert('Project Manager created successfully!')
      }
    } catch (err) {
      console.error('Error adding PM:', err)
      alert('Failed to add Project Manager: ' + getErrorMessage(err))
    }
  }

  const handleEditPM = async (pmId: string, pmData: Partial<ProjectManagerData>) => {
    try {
      // Always maintain PM role
      const pmToUpdate = {
        ...pmData,
        role: 'ProjectManager',
        jobRole: 'ProjectManager'
      }

      console.log('Updating PM with data:', pmToUpdate)

      const response = await api.put(`/admin/users/${pmId}`, pmToUpdate)
      
      if (response.data.success) {
        await loadData() // Reload data
        setEditingPM(null)
        alert('Project Manager updated successfully!')
      }
    } catch (err) {
      console.error('Error updating PM:', err)
      alert('Failed to update Project Manager: ' + getErrorMessage(err))
    }
  }

  const handleDeletePM = async (pmId: string) => {
    try {
      const response = await api.delete(`/admin/users/${pmId}`)
      
      if (response.data.success) {
        await loadData() // Reload data for accurate stats
        setDeletingPM(null)
        setShowDeleteModal(false)
        alert('Project Manager deleted successfully!')
      }
    } catch (err) {
      console.error('Error deleting PM:', err)
      alert('Failed to delete Project Manager: ' + getErrorMessage(err))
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

  const filteredPMs = projectManagers.filter(pm => {
    const matchesSearch = pm.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         pm.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         pm.email.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || pm.status === statusFilter
    const matchesCompany = companyFilter === 'all' || 
                          (companyFilter === 'assigned' && pm.companyId) ||
                          (companyFilter === 'unassigned' && !pm.companyId) ||
                          (pm.company && pm.company.name === companyFilter)
    return matchesSearch && matchesStatus && matchesCompany
  })

  return (
    <div className="pms-page">
      {/* Header Section */}
      <div className="pms-header">
        <div className="pms-header-content">
          <div className="pms-title-section">
            <h1 className="pms-title">Project Manager Management</h1>
            <p className="pms-subtitle">Manage Project Managers and company assignments</p>
          </div>
          <button 
            className="pms-add-button"
            onClick={() => setShowAddModal(true)}
          >
            <Plus className="w-5 h-5" />
            Add Project Manager
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="pms-stats">
        <div className="pms-stat-card">
          <div className="stat-card-icon blue">
            <Crown className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">{stats.totalPMs}</div>
            <div className="stat-card-label">Total PMs</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>+{stats.newThisWeek} this week</span>
            </div>
          </div>
        </div>

        <div className="pms-stat-card">
          <div className="stat-card-icon green">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">{stats.activePMs}</div>
            <div className="stat-card-label">Active PMs</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>+{Math.floor(stats.activePMs * 0.1)} this week</span>
            </div>
          </div>
        </div>

        <div className="pms-stat-card">
          <div className="stat-card-icon orange">
            <Building2 className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">{stats.assignedPMs}</div>
            <div className="stat-card-label">Assigned to Companies</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>+{Math.floor(stats.assignedPMs * 0.1)} this week</span>
            </div>
          </div>
        </div>

        <div className="pms-stat-card">
          <div className="stat-card-icon yellow">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">{stats.withoutCompanies}</div>
            <div className="stat-card-label">Unassigned PMs</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>+{Math.floor(stats.withoutCompanies * 0.05)} this week</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="pms-filters">
        <div className="search-advanced">
          <div className="search-input-wrapper">
            <Search className="search-icon" />
            <input
              type="text"
              placeholder="Search Project Managers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
          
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

          <select
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All PMs</option>
            <option value="assigned">Assigned to Companies</option>
            <option value="unassigned">Unassigned</option>
            {companies.filter(company => !company.hasPM).map(company => (
              <option key={company._id} value={company.name}>
                Available: {company.name}
              </option>
            ))}
          </select>

          <button className="refresh-button" onClick={loadData}>
            <Filter className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* PMs Grid */}
      <div className="pms-grid">
        {filteredPMs.map((pm) => (
          <div key={pm._id} className="pm-card">
            {/* Card Header */}
            <div className="pm-card-header">
              <div className="pm-logo">
                {pm.avatarUrl ? (
                  <img src={pm.avatarUrl} alt={`${pm.firstName} ${pm.lastName}`} />
                ) : (
                  <span className="pm-logo-text">{getNameInitials(pm.firstName, pm.lastName)}</span>
                )}
              </div>
              <button className="pm-card-menu">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>

            {/* PM Info */}
            <div className="pm-content">
              <h3 className="pm-name">{pm.firstName} {pm.lastName}</h3>
              <div className="pm-domain">
                <Globe className="w-4 h-4" />
                <span>{pm.email}</span>
              </div>
              
              <div className="pm-meta">
                <div className="pm-industry">
                  <span className="role-badge">Project Manager</span>
                </div>
                <div className="pm-status">
                  <span className={`status-badge ${getStatusColor(pm.status)}`}>
                    <div className="status-dot" />
                    {pm.status}
                  </span>
                </div>
              </div>

              {pm.company ? (
                <div className="company-info">
                  <Building2 className="w-4 h-4" />
                  <span>{pm.company.name}</span>
                </div>
              ) : (
                <div className="no-company-info">
                  <Building2 className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-500">No company assigned</span>
                </div>
              )}

              {pm.batch && (
                <div className="batch-info">
                  <span className="batch-badge">Batch: {pm.batch}</span>
                </div>
              )}

              <p className="pm-description">
                {pm.company 
                  ? `Project Manager overseeing ${pm.company.name} operations`
                  : 'Project Manager available for assignment'
                }
              </p>

              <div className="pm-stats">
                <div className="pm-stat">
                  <Briefcase className="w-4 h-4" />
                  <span>Active Projects: TBD</span>
                </div>
                <div className="pm-stat">
                  <Mail className="w-4 h-4" />
                  <span>{pm.lastLogin ? 'Active' : 'Never logged in'}</span>
                </div>
              </div>
            </div>

            {/* Card Footer */}
            <div className="pm-card-footer">
              <div className="pm-status">
                <span className={`status-badge ${getStatusColor(pm.status)}`}>
                  <div className="status-dot" />
                  {pm.status}
                </span>
              </div>

              <div className="pm-actions">
                <button 
                  className="action-button view" 
                  title="View Profile"
                  onClick={() => {
                    setViewingPM(pm)
                    setShowViewModal(true)
                  }}
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button 
                  className="action-button edit" 
                  title="Edit PM"
                  onClick={() => {
                    setEditingPM(pm)
                    setShowAddModal(true)
                  }}
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button 
                  className="action-button delete" 
                  title="Delete PM"
                  onClick={() => {
                    setDeletingPM(pm)
                    setShowDeleteModal(true)
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Card Bottom */}
            <div className="pm-card-bottom">
              <span className="created-date">Created {new Date(pm.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit PM Modal */}
      {showAddModal && (
        <AddPMModal
          onClose={() => {
            setShowAddModal(false)
            setEditingPM(null)
          }}
          onSave={editingPM ? 
            (data) => handleEditPM(editingPM._id, data) : 
            handleAddPM
          }
          pm={editingPM}
          companies={companies}
        />
      )}

      {/* View PM Modal */}
      {showViewModal && viewingPM && (
        <ViewPMModal
          pm={viewingPM}
          onClose={() => {
            setShowViewModal(false)
            setViewingPM(null)
          }}
          onEdit={() => {
            setShowViewModal(false)
            setEditingPM(viewingPM)
            setShowAddModal(true)
          }}
        />
      )}

      {/* Delete PM Modal */}
      {showDeleteModal && deletingPM && (
        <DeletePMModal
          pm={deletingPM}
          onClose={() => {
            setShowDeleteModal(false)
            setDeletingPM(null)
          }}
          onConfirm={() => handleDeletePM(deletingPM._id)}
        />
      )}

      {filteredPMs.length === 0 && !loading && (
        <div className="empty-state">
          <Crown className="w-12 h-12 text-gray-400" />
          <h3>No Project Managers found</h3>
          <p>Try adjusting your search or add a new Project Manager</p>
          <button className="add-pm-button" onClick={() => setShowAddModal(true)}>
            <Plus className="w-5 h-5" />
            Add Project Manager
          </button>
        </div>
      )}
    </div>
  )
}

// Add/Edit PM Modal Component
function AddPMModal({ 
  onClose, 
  onSave, 
  pm,
  companies
}: { 
  onClose: () => void
  onSave: (pmData: Partial<ProjectManagerData>) => void
  pm?: ProjectManagerData | null
  companies: CompanyData[]
}) {
  const [formData, setFormData] = useState({
    firstName: pm?.firstName || '',
    lastName: pm?.lastName || '',
    email: pm?.email || '',
    password: '',
    status: pm?.status || 'active',
    bio: pm?.bio || '',
    batch: pm?.batch || '',
    companyId: pm?.companyId || ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Basic validation
    if (!formData.firstName || !formData.lastName || !formData.email) {
      alert('Please fill in all required fields')
      return
    }

    if (!pm && !formData.password) {
      alert('Password is required for new Project Managers')
      return
    }

    // Prepare PM data - role and jobRole are automatically set to ProjectManager
    const pmData: Partial<ProjectManagerData> = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      status: formData.status as any,
    }

    // Add optional fields
    if (formData.password) pmData.password = formData.password
    if (formData.bio) pmData.bio = formData.bio
    if (formData.batch) pmData.batch = formData.batch
    if (formData.companyId) pmData.companyId = formData.companyId

    await onSave(pmData)
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  // Get available companies (those without assigned PMs) for new PMs
  const availableCompanies = pm ? companies : companies.filter(company => !company.hasPM)

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title">
            <Crown className="w-5 h-5 inline mr-2" />
            {pm ? 'Edit Project Manager' : 'Add New Project Manager'}
          </h2>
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
              <label className="form-label">{pm ? 'New Password' : 'Password'}{pm ? '' : ' *'}</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                className="form-input"
                placeholder={pm ? "Leave empty to keep current password" : "Enter password"}
                required={!pm}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Company Assignment *</label>
              <select
                value={formData.companyId}
                onChange={(e) => handleInputChange('companyId', e.target.value)}
                className="form-select"
                required
              >
                <option value="">Select Company</option>
                {availableCompanies.map(company => (
                  <option key={company._id} value={company._id}>
                    {company.name} ({company.industryType})
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                {pm ? 'Changing company assignment for existing PM' : 'Each company can only have one Project Manager'}
              </p>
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
                placeholder="Enter Project Manager bio..."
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
              {pm ? 'Update PM' : 'Create Project Manager'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// View PM Modal Component
function ViewPMModal({ 
  pm, 
  onClose, 
  onEdit 
}: { 
  pm: ProjectManagerData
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
              {pm.avatarUrl ? (
                <img src={pm.avatarUrl} alt={`${pm.firstName} ${pm.lastName}`} className="w-full h-full object-cover rounded-lg" />
              ) : (
                <span className="text-white font-bold text-lg">
                  {getNameInitials(pm.firstName, pm.lastName)}
                </span>
              )}
            </div>
            <div>
              <h2 className="modal-title">{pm.firstName} {pm.lastName}</h2>
              <p className="modal-subtitle">Project Manager • {pm.email}</p>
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
                  <span>{pm.firstName}</span>
                </div>
                <div className="view-item">
                  <label>Last Name</label>
                  <span>{pm.lastName}</span>
                </div>
                <div className="view-item">
                  <label>Email</label>
                  <span>{pm.email}</span>
                </div>
                <div className="view-item">
                  <label>Role</label>
                  <span className="bg-blue-100 text-blue-800 badge">
                    <Crown className="w-3 h-3 inline mr-1" />
                    Project Manager
                  </span>
                </div>
                <div className="view-item">
                  <label>Job Role</label>
                  <span>Project Manager</span>
                </div>
              </div>
            </div>

            {/* Company Assignment */}
            <div className="view-section">
              <h3 className="view-section-title">Company Assignment</h3>
              <div className="view-items">
                <div className="view-item">
                  <label>Assigned Company</label>
                  <span>{pm.company?.name || 'No company assigned'}</span>
                </div>
                <div className="view-item">
                  <label>Assignment Status</label>
                  <span className={`status-badge ${pm.company ? getStatusColor('active') : 'bg-gray-100 text-gray-700 border-gray-200'}`}>
                    <div className="status-dot" />
                    {pm.company ? 'Assigned' : 'Unassigned'}
                  </span>
                </div>
                <div className="view-item">
                  <label>PM Status</label>
                  <span className={`status-badge ${getStatusColor(pm.status)}`}>
                    <div className="status-dot" />
                    {pm.status}
                  </span>
                </div>
              </div>
            </div>

            {/* Additional Details */}
            <div className="view-section full-width">
                      <h3 className="view-section-title">Additional Details</h3>
              <div className="view-items">
                <div className="view-item">
                  <label>Bio</label>
                  <span>{pm.bio || 'No bio available'}</span>
                </div>
                <div className="view-item">
                  <label>Batch</label>
                  <span>{pm.batch || 'No batch specified'}</span>
                </div>
                <div className="view-item">
                  <label>Last Login</label>
                  <span>{pm.lastLogin ? new Date(pm.lastLogin).toLocaleString() : 'Never logged in'}</span>
                </div>
                <div className="view-item">
                  <label>Created</label>
                  <span>{new Date(pm.createdAt).toLocaleString()}</span>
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
            Edit Project Manager
          </button>
        </div>
      </div>
    </div>
  )
}

// Delete PM Modal Component
function DeletePMModal({ 
  pm, 
  onClose, 
  onConfirm 
}: { 
  pm: ProjectManagerData
  onClose: () => void
  onConfirm: () => void
}) {
  return (
    <div className="modal-overlay">
      <div className="modal-content delete-modal">
        <div className="modal-header">
          <h2 className="modal-title">Delete Project Manager</h2>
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
              <h3>Are you sure you want to delete this Project Manager?</h3>
              <p>
                This action will permanently delete <strong>{pm.firstName} {pm.lastName}</strong> and all associated data. 
                This action cannot be undone.
              </p>
              <div className="company-info">
                <div className="info-item">
                  <strong>Project Manager:</strong> {pm.firstName} {pm.lastName}
                </div>
                <div className="info-item">
                  <strong>Email:</strong> {pm.email}
                </div>
                <div className="info-item">
                  <strong>Role:</strong> Project Manager
                </div>
                <div className="info-item">
                  <strong>Company:</strong> {pm.company?.name || 'No company assigned'}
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
            Delete Project Manager
          </button>
        </div>
      </div>
    </div>
  )
}