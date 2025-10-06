import React, { useEffect, useState } from 'react'
import { 
  Briefcase, 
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
  Users,
  Award,
  BookOpen
} from 'lucide-react'
import { api, getErrorMessage } from '../../services/api'

interface EmployeeData {
  _id: string
  firstName: string
  lastName: string
  email: string
  role: 'Contributor'
  jobRole: 'SE' | 'QA' | 'UI/UX' | 'OPS'
  position: 'Intern' | 'Junior' | 'Senior' | 'Lead'
  status: 'active' | 'inactive' | 'suspended'
  bio?: string
  batch?: string
  company?: {
    _id: string
    name: string
    industryType: string
  }
  companyId?: string
  avatarUrl?: string
  createdAt: string
  lastLogin?: string
  planId?: string
  password?: string
}

interface EmployeeStats {
  totalEmployees: number
  activeEmployees: number
  interns: number
  juniorEmployees: number
  seniorEmployees: number
  leadEmployees: number
  newThisWeek: number
}

interface CompanyData {
  _id: string
  name: string
  domain: string
  industryType: string
  size: string
  collaborationStatus: string
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<EmployeeData[]>([])
  const [companies, setCompanies] = useState<CompanyData[]>([])
  const [stats, setStats] = useState<EmployeeStats>({
    totalEmployees: 0,
    activeEmployees: 0,
    interns: 0,
    juniorEmployees: 0,
    seniorEmployees: 0,
    leadEmployees: 0,
    newThisWeek: 0
  })
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [positionFilter, setPositionFilter] = useState('all')
  const [companyFilter, setCompanyFilter] = useState('all')
  const [jobRoleFilter, setJobRoleFilter] = useState('all')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState<EmployeeData | null>(null)
  const [viewingEmployee, setViewingEmployee] = useState<EmployeeData | null>(null)
  const [deletingEmployee, setDeletingEmployee] = useState<EmployeeData | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      
      // Load both Employees and Companies
      const [employeesResponse, companiesResponse] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/vendors')
      ])

      console.log('Employees Response:', employeesResponse.data)
      console.log('Companies Response:', companiesResponse.data)

      // Get only users with Contributor role (employees)
      const allUsers = employeesResponse.data.users || []
      const contributors = allUsers.filter((user: any) => user.role === 'Contributor')

      // Get companies data
      const companiesData = companiesResponse.data.vendors || []

      // Transform Employee data
      const transformedEmployees: EmployeeData[] = contributors.map((employee: any) => ({
        _id: employee._id,
        firstName: employee.firstName,
        lastName: employee.lastName,
        email: employee.email,
        role: employee.role,
        jobRole: employee.jobRole,
        position: employee.position || 'Junior',
        status: employee.status,
        bio: employee.bio,
        batch: employee.batch,
        company: employee.companyId,
        companyId: employee.companyId?._id || employee.companyId,
        avatarUrl: employee.avatarUrl,
        createdAt: employee.createdAt,
        lastLogin: employee.loginHistory && employee.loginHistory.length > 0 ? employee.loginHistory[0].at : null,
        planId: employee.planId
      }))

      // Transform companies data
      const transformedCompanies: CompanyData[] = companiesData.map((company: any) => ({
        _id: company._id,
        name: company.name,
        domain: company.domain,
        industryType: company.industryType,
        size: company.size,
        collaborationStatus: company.collaborationStatus
      }))

      setEmployees(transformedEmployees)
      setCompanies(transformedCompanies)
      
      // Calculate stats
      const now = new Date()
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      const newThisWeek = transformedEmployees.filter(emp => new Date(emp.createdAt) > weekAgo).length

      setStats({
        totalEmployees: transformedEmployees.length,
        activeEmployees: transformedEmployees.filter(emp => emp.status === 'active').length,
        interns: transformedEmployees.filter(emp => emp.position === 'Intern').length,
        juniorEmployees: transformedEmployees.filter(emp => emp.position === 'Junior').length,
        seniorEmployees: transformedEmployees.filter(emp => emp.position === 'Senior').length,
        leadEmployees: transformedEmployees.filter(emp => emp.position === 'Lead').length,
        newThisWeek
      })
    } catch (err) {
      console.error('Error loading data:', err)
      alert('Failed to load data: ' + getErrorMessage(err))
      
      // Fallback to empty data
      setEmployees([])
      setCompanies([])
      setStats({
        totalEmployees: 0,
        activeEmployees: 0,
        interns: 0,
        juniorEmployees: 0,
        seniorEmployees: 0,
        leadEmployees: 0,
        newThisWeek: 0
      })
    } finally {
      setLoading(false)
    }
  }

  const handleAddEmployee = async (employeeData: Partial<EmployeeData>) => {
    try {
      // Always set role to Contributor
      const employeeToCreate = {
        ...employeeData,
        role: 'Contributor'
      }

      console.log('Creating Employee with data:', employeeToCreate)

      const response = await api.post('/admin/users', employeeToCreate)
      
      if (response.data.success) {
        await loadData() // Reload data to get updated info
        setShowAddModal(false)
        alert('Employee created successfully!')
      }
    } catch (err) {
      console.error('Error adding employee:', err)
      alert('Failed to add Employee: ' + getErrorMessage(err))
    }
  }

  const handleEditEmployee = async (employeeId: string, employeeData: Partial<EmployeeData>) => {
    try {
      // Always maintain Contributor role
      const employeeToUpdate = {
        ...employeeData,
        role: 'Contributor'
      }

      console.log('Updating Employee with data:', employeeToUpdate)

      const response = await api.put(`/admin/users/${employeeId}`, employeeToUpdate)
      
      if (response.data.success) {
        await loadData() // Reload data
        setEditingEmployee(null)
        alert('Employee updated successfully!')
      }
    } catch (err) {
      console.error('Error updating employee:', err)
      alert('Failed to update Employee: ' + getErrorMessage(err))
    }
  }

  const handleDeleteEmployee = async (employeeId: string) => {
    try {
      const response = await api.delete(`/admin/users/${employeeId}`)
      
      if (response.data.success) {
        await loadData() // Reload data for accurate stats
        setDeletingEmployee(null)
        setShowDeleteModal(false)
        alert('Employee deleted successfully!')
      }
    } catch (err) {
      console.error('Error deleting employee:', err)
      alert('Failed to delete Employee: ' + getErrorMessage(err))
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

  const getPositionColor = (position: string) => {
    switch (position) {
      case 'Intern': return 'bg-blue-100 text-blue-800'
      case 'Junior': return 'bg-green-100 text-green-800'
      case 'Senior': return 'bg-orange-100 text-orange-800'
      case 'Lead': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getJobRoleIcon = (jobRole: string) => {
    switch (jobRole) {
      case 'SE': return '💻'
      case 'QA': return '🔍'
      case 'UI/UX': return '🎨'
      case 'OPS': return '⚙️'
      default: return '👤'
    }
  }

  const getNameInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
  }

  const filteredEmployees = employees.filter(employee => {
    const matchesSearch = employee.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         employee.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         employee.email.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || employee.status === statusFilter
    const matchesPosition = positionFilter === 'all' || employee.position === positionFilter
    const matchesJobRole = jobRoleFilter === 'all' || employee.jobRole === jobRoleFilter
    const matchesCompany = companyFilter === 'all' || 
                          (employee.company && employee.company.name === companyFilter)
    return matchesSearch && matchesStatus && matchesPosition && matchesJobRole && matchesCompany
  })

  return (
    <div className="employees-page">
      {/* Header Section */}
      <div className="employees-header">
        <div className="employees-header-content">
          <div className="employees-title-section">
            <h1 className="employees-title">Employee Management</h1>
            <p className="employees-subtitle">Manage employees, positions, and company assignments</p>
          </div>
          <button 
            className="employees-add-button"
            onClick={() => setShowAddModal(true)}
          >
            <Plus className="w-5 h-5" />
            Add Employee
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="employees-stats">
        <div className="employees-stat-card">
          <div className="stat-card-icon blue">
            <Users className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">{stats.totalEmployees}</div>
            <div className="stat-card-label">Total Employees</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>+{stats.newThisWeek} this week</span>
            </div>
          </div>
        </div>

        <div className="employees-stat-card">
          <div className="stat-card-icon green">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">{stats.activeEmployees}</div>
            <div className="stat-card-label">Active Employees</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>+{Math.floor(stats.activeEmployees * 0.1)} this week</span>
            </div>
          </div>
        </div>

        <div className="employees-stat-card">
          <div className="stat-card-icon purple">
            <BookOpen className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">{stats.interns}</div>
            <div className="stat-card-label">Interns</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>+{Math.floor(stats.interns * 0.1)} this week</span>
            </div>
          </div>
        </div>

        <div className="employees-stat-card">
          <div className="stat-card-icon orange">
            <Briefcase className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">{stats.juniorEmployees + stats.seniorEmployees + stats.leadEmployees}</div>
            <div className="stat-card-label">Developers</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>J:{stats.juniorEmployees} S:{stats.seniorEmployees} L:{stats.leadEmployees}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="employees-filters">
        <div className="search-advanced">
          <div className="search-input-wrapper">
            <Search className="search-icon" />
            <input
              type="text"
              placeholder="Search employees..."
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
            value={positionFilter}
            onChange={(e) => setPositionFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Positions</option>
            <option value="Intern">Intern</option>
            <option value="Junior">Junior</option>
            <option value="Senior">Senior</option>
            <option value="Lead">Lead</option>
          </select>

          <select
            value={jobRoleFilter}
            onChange={(e) => setJobRoleFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Job Roles</option>
            <option value="SE">Software Engineer</option>
            <option value="QA">Quality Assurance</option>
            <option value="UI/UX">UI/UX Designer</option>
            <option value="OPS">Operations</option>
          </select>

          <select
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Companies</option>
            {companies.map(company => (
              <option key={company._id} value={company.name}>
                {company.name}
              </option>
            ))}
          </select>

          <button className="refresh-button" onClick={loadData}>
            <Filter className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Employees Grid */}
      <div className="employees-grid">
        {filteredEmployees.map((employee) => (
          <div key={employee._id} className="employee-card">
            {/* Card Header */}
            <div className="employee-card-header">
              <div className="employee-logo">
                {employee.avatarUrl ? (
                  <img src={employee.avatarUrl} alt={`${employee.firstName} ${employee.lastName}`} />
                ) : (
                  <span className="employee-logo-text">{getNameInitials(employee.firstName, employee.lastName)}</span>
                )}
              </div>
              <button className="employee-card-menu">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>

            {/* Employee Info */}
            <div className="employee-content">
              <h3 className="employee-name">{employee.firstName} {employee.lastName}</h3>
              <div className="employee-domain">
                <Globe className="w-4 h-4" />
                <span>{employee.email}</span>
              </div>
              
              <div className="employee-meta">
                <div className="job-role-info">
                  <span className={`role-badge ${getJobRoleIcon(employee.jobRole)}`}>
                    {employee.jobRole}
                  </span>
                </div>
                <div className="position-info">
                  <span className={`position-badge ${getPositionColor(employee.position)}`}>
                    {employee.position}
                  </span>
                </div>
              </div>

              {employee.company ? (
                <div className="company-info">
                  <Building2 className="w-4 h-4" />
                  <span>{employee.company.name}</span>
                </div>
              ) : (
                <div className="no-company-info">
                  <Building2 className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-500">No company assigned</span>
                </div>
              )}

              {employee.batch && (
                <div className="batch-info">
                  <span className="batch-badge">Batch: {employee.batch}</span>
                </div>
              )}

              <p className="employee-description">
                {employee.position} {employee.jobRole} {employee.company 
                  ? `working at ${employee.company.name}` 
                  : 'available for assignment'
                }
              </p>

              <div className="employee-stats">
                <div className="employee-stat">
                  <User className="w-4 h-4" />
                  <span>{employee.position}</span>
                </div>
                <div className="employee-stat">
                  <Mail className="w-4 h-4" />
                  <span>{employee.lastLogin ? 'Active' : 'Never logged in'}</span>
                </div>
              </div>
            </div>

            {/* Card Footer */}
            <div className="employee-card-footer">
              <div className="employee-status">
                <span className={`status-badge ${getStatusColor(employee.status)}`}>
                  <div className="status-dot" />
                  {employee.status}
                </span>
              </div>

              <div className="employee-actions">
                <button 
                  className="action-button view" 
                  title="View Profile"
                  onClick={() => {
                    setViewingEmployee(employee)
                    setShowViewModal(true)
                  }}
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button 
                  className="action-button edit" 
                  title="Edit Employee"
                  onClick={() => {
                    setEditingEmployee(employee)
                    setShowAddModal(true)
                  }}
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button 
                  className="action-button delete" 
                  title="Delete Employee"
                  onClick={() => {
                    setDeletingEmployee(employee)
                    setShowDeleteModal(true)
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Card Bottom */}
            <div className="employee-card-bottom">
              <span className="created-date">Created {new Date(employee.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Employee Modal */}
      {showAddModal && (
        <AddEmployeeModal
          onClose={() => {
            setShowAddModal(false)
            setEditingEmployee(null)
          }}
          onSave={editingEmployee ? 
            (data) => handleEditEmployee(editingEmployee._id, data) : 
            handleAddEmployee
          }
          employee={editingEmployee}
          companies={companies}
        />
      )}

      {/* View Employee Modal */}
      {showViewModal && viewingEmployee && (
        <ViewEmployeeModal
          employee={viewingEmployee}
          onClose={() => {
            setShowViewModal(false)
            setViewingEmployee(null)
          }}
          onEdit={() => {
            setShowViewModal(false)
            setEditingEmployee(viewingEmployee)
            setShowAddModal(true)
          }}
        />
      )}

      {/* Delete Employee Modal */}
      {showDeleteModal && deletingEmployee && (
        <DeleteEmployeeModal
          employee={deletingEmployee}
          onClose={() => {
            setShowDeleteModal(false)
            setDeletingEmployee(null)
          }}
          onConfirm={() => handleDeleteEmployee(deletingEmployee._id)}
        />
      )}

      {filteredEmployees.length === 0 && !loading && (
        <div className="empty-state">
          <Users className="w-12 h-12 text-gray-400" />
          <h3>No employees found</h3>
          <p>Try adjusting your search or add a new employee</p>
          <button className="add-employee-button" onClick={() => setShowAddModal(true)}>
            <Plus className="w-5 h-5" />
            Add Employee
          </button>
        </div>
      )}
    </div>
  )
}

// Add/Edit Employee Modal Component
function AddEmployeeModal({ 
  onClose, 
  onSave, 
  employee,
  companies
}: { 
  onClose: () => void
  onSave: (employeeData: Partial<EmployeeData>) => void
  employee?: EmployeeData | null
  companies: CompanyData[]
}) {
  const [formData, setFormData] = useState({
    firstName: employee?.firstName || '',
    lastName: employee?.lastName || '',
    email: employee?.email || '',
    password: '',
    jobRole: employee?.jobRole || 'SE',
    position: employee?.position || 'Junior',
    status: employee?.status || 'active',
    bio: employee?.bio || '',
    batch: employee?.batch || '',
    companyId: employee?.companyId || ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Basic validation
    if (!formData.firstName || !formData.lastName || !formData.email) {
      alert('Please fill in all required fields')
      return
    }

    if (!employee && !formData.password) {
      alert('Password is required for new Employees')
      return
    }

    // Prepare employee data - role is automatically set to Contributor
    const employeeData: Partial<EmployeeData> = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      jobRole: formData.jobRole as any,
      position: formData.position as any,
      status: formData.status as any,
    }

    // Add optional fields
    if (formData.password) employeeData.password = formData.password
    if (formData.bio) employeeData.bio = formData.bio
    if (formData.batch) employeeData.batch = formData.batch
    if (formData.companyId) employeeData.companyId = formData.companyId

    await onSave(employeeData)
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title">
            <Briefcase className="w-5 h-5 inline mr-2" />
            {employee ? 'Edit Employee' : 'Add New Employee'}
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
              <label className="form-label">{employee ? 'New Password' : 'Password'}{employee ? '' : ' *'}</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                className="form-input"
                placeholder={employee ? "Leave empty to keep current password" : "Enter password"}
                required={!employee}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Job Role *</label>
              <select
                value={formData.jobRole}
                onChange={(e) => handleInputChange('jobRole', e.target.value)}
                className="form-select"
                required
              >
                <option value="SE">Software Engineer</option>
                <option value="QA">Quality Assurance</option>
                <option value="UI/UX">UI/UX Designer</option>
                <option value="OPS">Operations</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Position Level *</label>
              <select
                value={formData.position}
                onChange={(e) => handleInputChange('position', e.target.value)}
                className="form-select"
                required
              >
                <option value="Intern">Intern</option>
                <option value="Junior">Junior</option>
                <option value="Senior">Senior</option>
                <option value="Lead">Lead</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Company Assignment</label>
              <select
                value={formData.companyId}
                onChange={(e) => handleInputChange('companyId', e.target.value)}
                className="form-select"
              >
                <option value="">No Company Assignment</option>
                {companies.map(company => (
                  <option key={company._id} value={company._id}>
                    {company.name} ({company.industryType})
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Employees can work for companies in various positions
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
                placeholder="Enter employee bio..."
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
              {employee ? 'Update Employee' : 'Create Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// View Employee Modal Component
function ViewEmployeeModal({ 
  employee, 
  onClose, 
  onEdit 
}: { 
  employee: EmployeeData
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

  const getPositionColor = (position: string) => {
    switch (position) {
      case 'Intern': return 'bg-blue-100 text-blue-800'
      case 'Junior': return 'bg-green-100 text-green-800'
      case 'Senior': return 'bg-orange-100 text-orange-800'
      case 'Lead': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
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
              {employee.avatarUrl ? (
                <img src={employee.avatarUrl} alt={`${employee.firstName} ${employee.lastName}`} className="w-full h-full object-cover rounded-lg" />
              ) : (
                <span className="text-white font-bold text-lg">
                  {getNameInitials(employee.firstName, employee.lastName)}
                </span>
              )}
            </div>
            <div>
              <h2 className="modal-title">{employee.firstName} {employee.lastName}</h2>
              <p className="modal-subtitle">
                {employee.position} {employee.jobRole} • {employee.email}
              </p>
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
                  <span>{employee.firstName}</span>
                </div>
                <div className="view-item">
                  <label>Last Name</label>
                  <span>{employee.lastName}</span>
                </div>
                <div className="view-item">
                  <label>Email</label>
                  <span>{employee.email}</span>
                </div>
                <div className="view-item">
                  <label>Role</label>
                  <span className="bg-green-100 text-green-800 badge">
                    <Briefcase className="w-3 h-3 inline mr-1" />
                    Contributor
                  </span>
                </div>
                <div className="view-item">
                  <label>Job Role</label>
                  <span>{employee.jobRole}</span>
                </div>
                <div className="view-item">
                  <label>Position Level</label>
                  <span className={`position-badge ${getPositionColor(employee.position)}`}>
                    {employee.position}
                  </span>
                </div>
              </div>
            </div>

            {/* Company & Status */}
            <div className="view-section">
              <h3 className="view-section-title">Company & Status</h3>
              <div className="view-items">
                <div className="view-item">
                  <label>Assigned Company</label>
                  <span>{employee.company?.name || 'No company assigned'}</span>
                </div>
                <div className="view-item">
                  <label>Company Industry</label>
                  <span>{employee.company?.industryType || 'N/A'}</span>
                </div>
                <div className="view-item">
                  <label>Employee Status</label>
                  <span className={`status-badge ${getStatusColor(employee.status)}`}>
                    <div className="status-dot" />
                    {employee.status}
                  </span>
                </div>
                <div className="view-item">
                  <label>Last Login</label>
                  <span>{employee.lastLogin ? new Date(employee.lastLogin).toLocaleString() : 'Never logged in'}</span>
                </div>
              </div>
            </div>

            {/* Additional Details */}
            <div className="view-section full-width">
              <h3 className="view-section-title">Additional Details</h3>
              <div className="view-items">
                <div className="view-item">
                  <label>Bio</label>
                  <span>{employee.bio || 'No bio available'}</span>
                </div>
                <div className="view-item">
                  <label>Batch</label>
                  <span>{employee.batch || 'No batch specified'}</span>
                </div>
                <div className="view-item">
                  <label>Created</label>
                  <span>{new Date(employee.createdAt).toLocaleString()}</span>
                </div>
                <div className="view-item">
                  <label>Profile Avatar</label>
                  <span>{employee.avatarUrl ? 'Custom avatar set' : 'Using initials'}</span>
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
            Edit Employee
          </button>
        </div>
      </div>
    </div>
  )
}

// Delete Employee Modal Component
function DeleteEmployeeModal({ 
  employee, 
  onClose, 
  onConfirm 
}: { 
  employee: EmployeeData
  onClose: () => void
  onConfirm: () => void
}) {
  return (
    <div className="modal-overlay">
      <div className="modal-content delete-modal">
        <div className="modal-header">
          <h2 className="modal-title">Delete Employee</h2>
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
              <h3>Are you sure you want to delete this employee?</h3>
              <p>
                This action will permanently delete <strong>{employee.firstName} {employee.lastName}</strong> and all associated data. 
                This action cannot be undone.
              </p>
              <div className="company-info">
                <div className="info-item">
                  <strong>Employee:</strong> {employee.firstName} {employee.lastName}
                </div>
                <div className="info-item">
                  <strong>Email:</strong> {employee.email}
                </div>
                <div className="info-item">
                  <strong>Position:</strong> {employee.position} {employee.jobRole}
                </div>
                <div className="info-item">
                  <strong>Company:</strong> {employee.company?.name || 'No company assigned'}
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
            Delete Employee
          </button>
        </div>
      </div>
    </div>
  )
}