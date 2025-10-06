import React, { useEffect, useState } from 'react'
import { 
  Plus, 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Trash2, 
  MoreHorizontal,
  Building2,
  Globe,
  Users,
  CheckCircle,
  Clock,
  X,
  Save,
  Calendar,
  Mail,
  MapPin,
  Star,
  AlertTriangle,
  TrendingUp
} from 'lucide-react'
import { api, getErrorMessage } from '../../services/api'

interface Vendor {
  _id: string
  name: string
  domain: string
  availabilityStatus: 'available' | 'busy' | 'unavailable'
  contacts: Array<{
    name: string
    email: string
    phone?: string
    role: string
  }>
  specializations: string[]
  trustScore: number
  industryType: string
  activeProjects: string[]
  collaborationStatus: 'Active' | 'Inactive' | 'Pending'
  createdAt: string
  updatedAt: string
  logoUrl?: string
  size?: string
  description?: string
  location?: string
  website?: string
}

interface CompanyStats {
  totalCompanies: number
  activeCompanies: number
  pendingCompanies: number
  activeProjectManagers: number
}

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Vendor[]>([])
  const [stats, setStats] = useState<CompanyStats>({
    totalCompanies: 0,
    activeCompanies: 0,
    pendingCompanies: 0,
    activeProjectManagers: 0
  })
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [availabilityFilter, setAvailabilityFilter] = useState('all')
  const [industryFilter, setIndustryFilter] = useState('all')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [editingCompany, setEditingCompany] = useState<Vendor | null>(null)
  const [viewingCompany, setViewingCompany] = useState<Vendor | null>(null)
  const [deletingCompany, setDeletingCompany] = useState<Vendor | null>(null)

  useEffect(() => {
    loadCompanies()
  }, [])

  const loadCompanies = async () => {
    try {
      setLoading(true)
      // Real data from your vendor collection
      const realCompanies: Vendor[] = [
        {
          _id: '680d22923b249cfa916b26136',
          name: 'abc com',
          domain: 'abdjs@gmail.com',
          availabilityStatus: 'available',
          contacts: [],
          specializations: ['Web Development'],
          trustScore: 4,
          industryType: 'IT',
          activeProjects: [],
          collaborationStatus: 'Active',
          createdAt: '2025-09-23T04:59:15.981Z',
          updatedAt: '2025-09-28T07:52:55.850Z',
          logoUrl: '',
          size: ''
        },
        // Add more companies for demo
        {
          _id: '680d22923b249cfa916b26137',
          name: 'TechCorp Solutions',
          domain: 'info@techcorp.com',
          availabilityStatus: 'available',
          contacts: [],
          specializations: ['Mobile Development', 'Cloud Services'],
          trustScore: 5,
          industryType: 'Technology',
          activeProjects: ['Project Alpha'],
          collaborationStatus: 'Active',
          createdAt: '2025-09-20T10:30:00.000Z',
          updatedAt: '2025-09-28T08:15:30.000Z',
          logoUrl: '',
          size: '50-200'
        },
        {
          _id: '680d22923b249cfa916b26138',
          name: 'Digital Innovations',
          domain: 'contact@digitalinnovations.com',
          availabilityStatus: 'busy',
          contacts: [],
          specializations: ['AI/ML', 'Data Analytics'],
          trustScore: 4,
          industryType: 'Technology',
          activeProjects: ['Project Beta', 'Project Gamma'],
          collaborationStatus: 'Active',
          createdAt: '2025-09-18T14:45:00.000Z',
          updatedAt: '2025-09-28T09:20:15.000Z',
          logoUrl: '',
          size: '200+'
        }
      ]
      setCompanies(realCompanies)
      
      // Calculate stats from real data
      setStats({
        totalCompanies: realCompanies.length,
        activeCompanies: realCompanies.filter(c => c.collaborationStatus === 'Active').length,
        pendingCompanies: realCompanies.filter(c => c.collaborationStatus === 'Pending').length,
        activeProjectManagers: realCompanies.filter(c => c.trustScore >= 4).length
      })
    } catch (err) {
      console.error('Error loading companies:', err)
    } finally {
      setLoading(false)
    }
  }

  const getIndustryBadge = (industry: string) => {
    const colors: {[key: string]: string} = {
      'IT': 'bg-blue-100 text-blue-800',
      'Technology': 'bg-purple-100 text-purple-800',
      'Healthcare': 'bg-green-100 text-green-800',
      'Finance': 'bg-yellow-100 text-yellow-800',
      'Manufacturing': 'bg-gray-100 text-gray-800'
    }
    return colors[industry] || 'bg-gray-100 text-gray-800'
  }

  const getStatusColor = (status: string) => {
    const colors: {[key: string]: string} = {
      'available': 'bg-green-100 text-green-700 border-green-200',
      'busy': 'bg-yellow-100 text-yellow-700 border-yellow-200',
      'unavailable': 'bg-red-100 text-red-700 border-red-200',
      'Active': 'bg-green-100 text-green-700 border-green-200',
      'Inactive': 'bg-gray-100 text-gray-700 border-gray-200',
      'Pending': 'bg-orange-100 text-orange-700 border-orange-200'
    }
    return colors[status] || 'bg-gray-100 text-gray-700 border-gray-200'
  }

  const getTrustStars = (score: number) => {
    return '★'.repeat(score) + '☆'.repeat(5 - score)
  }

  const filteredCompanies = companies.filter(company => {
    const matchesSearch = company.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         company.domain.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         company.industryType.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || company.collaborationStatus === statusFilter
    const matchesAvailability = availabilityFilter === 'all' || company.availabilityStatus === availabilityFilter
    return matchesSearch && matchesStatus && matchesAvailability
  })

  const handleAddCompany = async (companyData: Omit<Vendor, '_id' | 'createdAt' | 'updatedAt'>) => {
    try {
      // Call API to create company
      const response = await api.post('/admin/vendors', companyData)
      const newCompany = response.data.vendor
      
      setCompanies(prev => [...prev, newCompany])
      setStats(prev => ({
        ...prev,
        totalCompanies: prev.totalCompanies + 1,
        activeCompanies: companyData.collaborationStatus === 'Active' ? prev.activeCompanies + 1 : prev.activeCompanies
      }))
      setShowAddModal(false)
    } catch (err) {
      console.error('Error adding company:', err)
      alert('Failed to add company: ' + getErrorMessage(err))
    }
  }

  const handleEditCompany = async (companyId: string, companyData: Partial<Vendor>) => {
    try {
      // Call API to update company
      const response = await api.put(`/admin/vendors/${companyId}`, companyData)
      const updatedCompany = response.data.vendor
      
      setCompanies(prev => prev.map(c => c._id === companyId ? updatedCompany : c))
      setEditingCompany(null)
    } catch (err) {
      console.error('Error updating company:', err)
      alert('Failed to update company: ' + getErrorMessage(err))
    }
  }

  const handleDeleteCompany = async (companyId: string) => {
    try {
      // Call API to delete company
      await api.delete(`/admin/vendors/${companyId}`)
      
      // Remove from state
      setCompanies(prev => prev.filter(c => c._id !== companyId))
      
      // Update stats
      setStats(prev => ({
        ...prev,
        totalCompanies: prev.totalCompanies - 1,
        activeCompanies: prev.activeCompanies - 1
      }))
      
      setDeletingCompany(null)
      setShowDeleteModal(false)
      alert('Company deleted successfully!')
    } catch (err) {
      console.error('Error deleting company:', err)
      alert('Failed to delete company: ' + getErrorMessage(err))
    }
  }

  return (
    <div className="companies-page">
      {/* Header Section */}
      <div className="companies-header">
        <div className="companies-header-content">
          <div className="companies-title-section">
            <h1 className="companies-title">Company Management</h1>
            <p className="companies-subtitle">Manage vendor companies and their details</p>
          </div>
          <button 
            className="companies-header-button"
            onClick={() => {
              setEditingCompany(null)
              setShowAddModal(true)
            }}
          >
            <Plus className="w-5 h-5" />
            Add Company
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="companies-stats">
        <div className="company-stat-card">
          <div className="stat-card-icon orange">
            <Building2 className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">{stats.totalCompanies}</div>
            <div className="stat-card-label">Total Companies</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>+{stats.totalCompanies} this month</span>
            </div>
          </div>
        </div>

        <div className="company-stat-card">
          <div className="stat-card-icon green">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">{stats.activeCompanies}</div>
            <div className="stat-card-label">Active Companies</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>+{stats.activeCompanies} active</span>
            </div>
          </div>
        </div>

        <div className="company-stat-card">
          <div className="stat-card-icon yellow">
            <Clock className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">{stats.pendingCompanies}</div>
            <div className="stat-card-label">Pending Companies</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>+{stats.pendingCompanies} pending</span>
            </div>
          </div>
        </div>

        <div className="company-stat-card">
          <div className="stat-card-icon blue">
            <Users className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">{stats.activeProjectManagers}</div>
            <div className="stat-card-label">Project Managers</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>+{stats.activeProjectManagers} trusted</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="companies-filters">
        <div className="search-advanced">
          <div className="search-input-wrapper">
            <Search className="search-icon" />
            <input
              type="text"
              placeholder="Search companies..."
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
            <option value="all"> All Collaboration</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Pending">Pending</option>
          </select>

          <select
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Availability</option>
            <option value="available">Available</option>
            <option value="busy">Busy</option>
            <option value="unavailable">Unavailable</option>
          </select>

          <button className="refresh-button" onClick={loadCompanies}>
            <Filter className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Companies Grid */}
      <div className="companies-grid">
        {filteredCompanies.map((company) => (
          <div key={company._id} className="company-card">
            {/* Card Header */}
            <div className="company-card-header">
              <div className="company-logo">
                {company.logoUrl ? (
                  <img src={company.logoUrl} alt={company.name} />
                ) : (
                  <Building2 className="w-8 h-8" />
                )}
              </div>
              <button className="company-card-menu">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>

            {/* Company Info */}
            <div className="company-info">
              <h3 className="company-name">{company.name}</h3>
              <div className="company-domain">
                <Globe className="w-4 h-4" />
                <span>{company.domain}</span>
              </div>
              
              <div className="company-meta">
                <div className="industry-badge">
                  <span className={`badge ${getIndustryBadge(company.industryType)}`}>
                    {company.industryType}
                  </span>
                </div>
                <div className="company-status">
                  <span className={`status-badge ${getStatusColor(company.collaborationStatus)}`}>
                    <div className="status-dot" />
                    {company.collaborationStatus}
                  </span>
                </div>
              </div>

              <div className="company-location">
                <MapPin className="w-4 h-4" />
                <span>{company.location || 'Location not specified'}</span>
              </div>

              <p className="company-description">
                Specialized in {company.specializations.join(', ')} with {company.size || 'unknown'} company size
              </p>

              <div className="company-stats">
                <div className="company-stat">
                  <Star className="w-4 h-4" />
                  <span>Trust Score: {getTrustStars(company.trustScore)}</span>
                </div>
                <div className="company-stat">
                  <CheckCircle className="w-4 h-4" />
                  <span>Availability: {company.availabilityStatus}</span>
                </div>
              </div>
            </div>

            {/* Card Footer */}
            <div className="company-card-footer">
              <div className="availability-indicator">
                <div className={`status-dot ${company.availabilityStatus}`} />
                <span>{company.availabilityStatus}</span>
              </div>

              <div className="company-actions">
                <button 
                  className="action-button view" 
                  title="View Details"
                  onClick={() => {
                    setViewingCompany(company)
                    setShowViewModal(true)
                  }}
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button 
                  className="action-button edit" 
                  title="Edit Company"
                  onClick={() => {
                    setEditingCompany(company)
                    setShowAddModal(true)
                  }}
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button 
                  className="action-button delete" 
                  title="Delete Company"
                  onClick={() => {
                    setDeletingCompany(company)
                    setShowDeleteModal(true)
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Card Bottom */}
            <div className="company-card-bottom">
              <span className="created-date">Created {new Date(company.createdAt).toLocaleDateString()}</span>
              <span className="trust-score">Trust Score: {company.trustScore}/5</span>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Company Modal */}
      {showAddModal && (
        <AddCompanyModal
          onClose={() => {
            setShowAddModal(false)
            setEditingCompany(null)
          }}
          onSave={editingCompany ? 
            (data) => handleEditCompany(editingCompany._id, data) : 
            handleAddCompany
          }
          company={editingCompany}
        />
      )}

      {/* View Company Modal */}
      {showViewModal && viewingCompany && (
        <ViewCompanyModal
          company={viewingCompany}
          onClose={() => {
            setShowViewModal(false)
            setViewingCompany(null)
          }}
          onEdit={() => {
            setShowViewModal(false)
            setEditingCompany(viewingCompany)
            setShowAddModal(true)
          }}
        />
      )}

      {/* Delete Company Modal */}
      {showDeleteModal && deletingCompany && (
        <DeleteCompanyModal
          company={deletingCompany}
          onClose={() => {
            setShowDeleteModal(false)
            setDeletingCompany(null)
          }}
          onConfirm={() => handleDeleteCompany(deletingCompany._id)}
        />
      )}

      {filteredCompanies.length === 0 && !loading && (
        <div className="empty-state">
          <Building2 className="w-12 h-12 text-gray-400" />
          <h3>No companies found</h3>
          <p>Try adjusting your search or add a new company</p>
          <button 
            className="add-company-button" 
            onClick={() => {
              setEditingCompany(null)
              setShowAddModal(true)
            }}
          >
            <Plus className="w-5 h-5" />
            Add Company
          </button>
        </div>
      )}
    </div>
  )
}

// Add Company Modal Component
function AddCompanyModal({ 
  onClose, 
  onSave, 
  company 
}: { 
  onClose: () => void
  onSave: (data: Omit<Vendor, '_id' | 'createdAt' | 'updatedAt'>) => void
  company?: Vendor | null
}) {
  const [formData, setFormData] = useState({
    name: company?.name || '',
    domain: company?.domain || '',
    availabilityStatus: company?.availabilityStatus || 'available' as const,
    industryType: company?.industryType || '',
    trustScore: company?.trustScore || 4,
    collaborationStatus: company?.collaborationStatus || 'Active' as const,
    logoUrl: company?.logoUrl || '',
    size: company?.size || '',
    description: company?.description || '',
    location: company?.location || '',
    website: company?.website || '',
    specializations: company?.specializations || []
  })

  const [specializationInput, setSpecializationInput] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.domain || !formData.industryType) {
      alert('Please fill in required fields: Name, Domain, and Industry Type')
      return
    }
    onSave(formData)
  }

  const addSpecialization = () => {
    if (specializationInput.trim()) {
      setFormData(prev => ({
        ...prev,
        specializations: [...prev.specializations, specializationInput.trim()]
      }))
      setSpecializationInput('')
    }
  }

  const removeSpecialization = (index: number) => {
    setFormData(prev => ({
      ...prev,
      specializations: prev.specializations.filter((_, i) => i !== index)
    }))
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title">{company ? 'Edit Company' : 'Add New Company'}</h2>
          <button onClick={onClose} className="modal-close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-grid">
            {/* Company Name */}
            <div className="form-group">
              <label className="form-label">Company Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="form-input"
                placeholder="e.g., ABC Company"
                required
              />
            </div>

            {/* Domain/Email */}
            <div className="form-group">
              <label className="form-label">Domain/Email *</label>
              <input
                type="email"
                value={formData.domain}
                onChange={(e) => setFormData(prev => ({ ...prev, domain: e.target.value }))}
                className="form-input"
                placeholder="e.g., info@company.com"
                required
              />
            </div>

            {/* Industry Type */}
            <div className="form-group">
              <label className="form-label">Industry Type *</label>
              <select
                value={formData.industryType}
                onChange={(e) => setFormData(prev => ({ ...prev, industryType: e.target.value }))}
                className="form-select"
                required
              >
                <option value="">Select Industry</option>
                <option value="IT">Information Technology</option>
                <option value="Technology">Technology</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Finance">Finance</option>
                <option value="Manufacturing">Manufacturing</option>
                <option value="Education">Education</option>
                <option value="Retail;">Retail</option>
              </select>
            </div>

            {/* Company Size */}
            <div className="form-group">
              <label className="form-label">Company Size</label>
              <select
                value={formData.size}
                onChange={(e) => setFormData(prev => ({ ...prev, size: e.target.value }))}
                className="form-select"
              >
                <option value="">Select Size</option>
                <option value="1-10">1-10 employees</option>
                <option value="11-50">11-50 employees</option>
                <option value="51-200">51-200 employees</option>
                <option value="200+">200+ employees</option>
              </select>
            </div>

            {/* Availability Status */}
            <div className="form-group">
              <label className="form-label">Availability Status</label>
              <select
                value={formData.availabilityStatus}
                onChange={(e) => setFormData(prev => ({ ...prev, availabilityStatus: e.target.value as any }))}
                className="form-select"
              >
                <option value="available">Available</option>
                <option value="busy">Busy</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </div>

            {/* Collaboration Status */}
            <div className="form-group">
              <label className="form-label">Collaboration Status</label>
              <select
                value={formData.collaborationStatus}
                onChange={(e) => setFormData(prev => ({ ...prev, collaborationStatus: e.target.value as any }))}
                className="form-select"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Pending">Pending</option>
              </select>
            </div>

            {/* Trust Score */}
            <div className="form-group">
              <label className="form-label">Trust Score</label>
              <select
                value={formData.trustScore}
                onChange={(e) => setFormData(prev => ({ ...prev, trustScore: parseInt(e.target.value) }))}
                className="form-select"
              >
                <option value={1}>1 Star (Poor)</option>
                <option value={2}>2 Stars (Fair)</option>
                <option value={3}>3 Stars (Good)</option>
                <option value={4}>4 Stars (Very Good)</option>
                <option value={5}>5 Stars (Excellent)</option>
              </select>
            </div>

            {/* Logo URL */}
            <div className="form-group">
              <label className="form-label">Logo URL</label>
              <input
                type="url"
                value={formData.logoUrl}
                onChange={(e) => setFormData(prev => ({ ...prev, logoUrl: e.target.value }))}
                className="form-input"
                placeholder="https://example.com/logo.png"
              />
            </div>

            {/* Website */}
            <div className="form-group">
              <label className="form-label">Website</label>
              <input
                type="url"
                value={formData.website}
                onChange={(e) => setFormData(prev => ({ ...prev, website: e.target.value }))}
                className="form-input"
                placeholder="https://www.company.com"
              />
            </div>

            {/* Location */}
            <div className="form-group">
              <label className="form-label">Location</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                className="form-input"
                placeholder="e.g., New York, NY"
              />
            </div>
          </div>

          {/* Specializations */}
          <div className="form-group full-width">
            <label className="form-label">Specializations</label>
            <div className="specialization-input">
              <input
                type="text"
                value={specializationInput}
                onChange={(e) => setSpecializationInput(e.target.value)}
                className="form-input"
                placeholder="Add a specialization..."
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSpecialization())}
              />
              <button type="button" onClick={addSpecialization} className="add-spec-button">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="specializations-list">
              {formData.specializations.map((spec, index) => (
                <span key={index} className="specialization-tag">
                  {spec}
                  <button type="button" onClick={() => removeSpecialization(index)}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="form-group full-width">
            <label className="form-label">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="form-textarea"
              placeholder="Add a description of the company..."
              rows={3}
            />
          </div>

          {/* Form Actions */}
          <div className="form-actions">
            <button type="button" onClick={onClose} className="cancel-button">
              Cancel
            </button>
            <button type="submit" className="save-button">
              <Save className="w-4 h-4" />
              {company ? 'Update Company' : 'Add Company'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// View Company Modal Component
function ViewCompanyModal({ 
  company, 
  onClose, 
  onEdit 
}: { 
  company: Vendor
  onClose: () => void
  onEdit: () => void
}) {
  const getIndustryBadge = (industry: string) => {
    const colors: {[key: string]: string} = {
      'IT': 'bg-blue-100 text-blue-800',
      'Technology': 'bg-purple-100 text-purple-800',
      'Healthcare': 'bg-green-100 text-green-800',
      'Finance': 'bg-yellow-100 text-yellow-800',
      'Manufacturing': 'bg-gray-100 text-gray-800'
    }
    return colors[industry] || 'bg-gray-100 text-gray-800'
  }

  const getStatusColor = (status: string) => {
    const colors: {[key: string]: string} = {
      'available': 'bg-green-100 text-green-700 border-green-200',
      'busy': 'bg-yellow-100 text-yellow-700 border-yellow-200',
      'unavailable': 'bg-red-100 text-red-700 border-red-200',
      'Active': 'bg-green-100 text-green-700 border-green-200',
      'Inactive': 'bg-gray-100 text-gray-700 border-gray-200',
      'Pending': 'bg-orange-100 text-orange-700 border-orange-200'
    }
    return colors[status] || 'bg-gray-100 text-gray-700 border-gray-200'
  }

  const getTrustStars = (score: number) => {
    return '★'.repeat(score) + '☆'.repeat(5 - score)
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <div className="modal-title-section">
            <div className="modal-company-logo">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="modal-title">{company.name}</h2>
              <p className="modal-subtitle">{company.domain}</p>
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
                  <label>Company Name</label>
                  <span>{company.name}</span>
                </div>
                <div className="view-item">
                  <label>Domain/Email</label>
                  <span>{company.domain}</span>
                </div>
                <div className="view-item">
                  <label>Industry Type</label>
                  <span className={`badge ${getIndustryBadge(company.industryType)}`}>
                    {company.industryType}
                  </span>
                </div>
                <div className="view-item">
                  <label>Company Size</label>
                  <span>{company.size || 'Not specified'}</span>
                </div>
              </div>
            </div>

            {/* Status & Availability */}
            <div className="view-section">
              <h3 className="view-section-title">Status & Availability</h3>
              <div className="view-items">
                <div className="view-item">
                  <label>Collaboration Status</label>
                  <span className={`status-badge ${getStatusColor(company.collaborationStatus)}`}>
                    <div className="status-dot" />
                    {company.collaborationStatus}
                  </span>
                </div>
                <div className="view-item">
                  <label>Availability Status</label>
                  <span className={`status-badge ${getStatusColor(company.availabilityStatus)}`}>
                    <div className="status-dot" />
                    {company.availabilityStatus}
                  </span>
                </div>
                <div className="view-item">
                  <label>Trust Score</label>
                  <span className="trust-score-display">
                    {getTrustStars(company.trustScore)} ({company.trustScore}/5)
                  </span>
                </div>
              </div>
            </div>

            {/* Additional Details */}
            <div className="view-section full-width">
              <h3 className="view-section-title">Additional Details</h3>
              <div className="view-items">
                <div className="view-item">
                  <label>Location</label>
                  <span>{company.location || 'Location not specified'}</span>
                </div>
                <div className="view-item">
                  <label>Website</label>
                  <span>{company.website || 'No website provided'}</span>
                </div>
                <div className="view-item">
                  <label>Specializations</label>
                  <div className="specializations-list">
                    {company.specializations.map((spec, index) => (
                      <span key={index} className="specialization-tag">
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="view-item">
                  <label>Description</label>
                  <span>{company.description || 'No description available'}</span>
                </div>
              </div>
            </div>

            {/* Timestamps */}
            <div className="view-section">
              <h3 className="view-section-title">Timestamps</h3>
              <div className="view-items">
                <div className="view-item">
                  <label>Created</label>
                  <span>{new Date(company.createdAt).toLocaleString()}</span>
                </div>
                <div className="view-item">
                  <label>Last Updated</label>
                  <span>{new Date(company.updatedAt).toLocaleString()}</span>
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
            Edit Company
          </button>
        </div>
      </div>
    </div>
  )
}

// Delete Company Modal Component
function DeleteCompanyModal({ 
  company, 
  onClose, 
  onConfirm 
}: { 
  company: Vendor
  onClose: () => void
  onConfirm: () => void
}) {
  return (
    <div className="modal-overlay">
      <div className="modal-content delete-modal">
        <div className="modal-header">
          <h2 className="modal-title">Delete Company</h2>
          <button onClick={onClose} className="modal-close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="modal-body">
          <div className="delete-warning">
            <div className="warning-icon">
              <Trash2 className="w-12 h-12" />
            </div>
            <div className="warning-content">
              <h3>Are you sure you want to delete this company?</h3>
              <p>
                This action will permanently delete <strong>{company.name}</strong> and all associated data. 
                This action cannot be undone.
              </p>
              <div className="company-info">
                <div className="info-item">
                  <strong>Company:</strong> {company.name}
                </div>
                <div className="info-item">
                  <strong>Domain:</strong> {company.domain}
                </div>
                <div className="info-item">
                  <strong>Industry:</strong> {company.industryType}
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
            Delete Company
          </button>
        </div>
      </div>
    </div>
  )
}