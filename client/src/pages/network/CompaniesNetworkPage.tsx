import React, { useEffect, useMemo, useState } from 'react'
import StatsCards from '../../components/network/StatsCards'
import CompanyCard from '@/components/network/CompanyCard'
import PartnerCompanyModal from '@/components/network/PartnerCompanyModal'
import CollaborationRequestModal from '@/components/network/CollaborationRequestModal'
import { networkService, PartnerCompany } from '@/services/networkService'
import { collaborationService } from '@/services/collaborationService'
import { api, getErrorMessage } from '@/services/api'
import { useAuth } from '@/state/AuthContext'
import Button from '@/components/common/Button'
import { 
  Building2, 
  Search, 
  Filter, 
  Plus, 
  Users, 
  Handshake, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Star,
  MapPin,
  Briefcase,
  TrendingUp,
  Globe,
  Phone,
  Mail,
  Calendar,
  DollarSign,
  Target,
  Zap
} from 'lucide-react'

export default function CompaniesNetworkPage() {
  const { user } = useAuth()
  const [companies, setCompanies] = useState<PartnerCompany[]>([])
  const [analytics, setAnalytics] = useState<any>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [industryFilter, setIndustryFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [target, setTarget] = useState<PartnerCompany | null>(null)
  const [projects, setProjects] = useState<{ _id: string, name: string, status: string }[]>([])
  const [pendingRequests, setPendingRequests] = useState<any[]>([])
  const [showPendingRequests, setShowPendingRequests] = useState(false)
  const [incomingRequests, setIncomingRequests] = useState<any[]>([])
  const [showIncomingRequests, setShowIncomingRequests] = useState(false)

  // Permission checks
  const isAdmin = user?.role === 'Admin'
  const isPM = user?.role === 'ProjectManager'

  useEffect(() => {
    loadAll()
    loadPendingRequests()
    loadIncomingRequests()
  }, [])

  async function loadAll() {
    setLoading(true); setError(null)
    try {
      const [companies, analytics, projectsData] = await Promise.all([
        networkService.listCompanies(),
        api.get('/network/analytics').then(r => r.data),
        api.get('/projects').then(r => r.data)
      ])
      setCompanies(companies)
      setAnalytics(analytics)
      setProjects(projectsData.projects || [])
    } catch (e: any) {
      setError(getErrorMessage(e))
    } finally {
      setLoading(false)
    }
  }

  async function loadPendingRequests() {
    try {
      const { data } = await api.get('/collaboration/requests/sent')
      setPendingRequests(data.requests || [])
    } catch (e) {
      console.error('Failed to load pending requests:', e)
    }
  }

  async function loadIncomingRequests() {
    try {
      const { data } = await api.get('/collaboration/requests/received')
      setIncomingRequests(data.requests || [])
    } catch (e) {
      console.error('Failed to load incoming requests:', e)
    }
  }

  const handleAcceptRequest = async (requestId: string) => {
    try {
      await api.put(`/collaboration/requests/${requestId}/accept`)
      await loadIncomingRequests()
      await loadAll()
    } catch (e) {
      alert('Failed to accept request')
    }
  }

  const handleRejectRequest = async (requestId: string) => {
    try {
      await api.put(`/collaboration/requests/${requestId}/reject`)
      await loadIncomingRequests()
    } catch (e) {
      alert('Failed to reject request')
    }
  }

  const filtered = useMemo(() => {
    let filtered = companies

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.trim().toLowerCase()
      filtered = filtered.filter(c => 
        c.companyName?.toLowerCase().includes(query) || 
        ((c as any).domain?.toLowerCase().includes(query)) ||
        c.industryType?.toLowerCase().includes(query) || 
        (c.specializations || []).some(s => s.toLowerCase().includes(query))
      )
    }

    // Industry filter
    if (industryFilter) {
      filtered = filtered.filter(c => c.industryType === industryFilter)
    }

    // Status filter
    if (statusFilter) {
      filtered = filtered.filter(c => c.collaborationStatus === statusFilter)
    }

    return filtered
  }, [companies, searchQuery, industryFilter, statusFilter])

  // Get unique industries for filter dropdown
  const industries = useMemo(() => {
    const unique = [...new Set(companies.map(c => c.industryType).filter(Boolean))]
    return unique.sort()
  }, [companies])

  // Get pending projects for collaboration
  const pendingProjects = useMemo(() => {
    return projects.filter(p => p.status === 'Planning' || p.status === 'In Progress')
  }, [projects])

  const handleSendRequest = (company: PartnerCompany) => {
    if (pendingProjects.length === 0) {
      alert('No pending projects available for collaboration. Please create a project first.')
      return
    }
    setTarget(company)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <Building2 className="h-8 w-8 text-blue-600" />
                Companies Network
              </h1>
              <p className="text-gray-600 mt-2">
                Connect with IT companies and send collaboration requests for pending projects
              </p>
            </div>
            <div className="flex items-center gap-3">
              {isAdmin && (
                <Button
                  onClick={() => setShowAdd(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Add Company
                </Button>
              )}
              <Button
                onClick={() => setShowPendingRequests(true)}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
              >
                <Handshake className="h-4 w-4" />
                Sent ({pendingRequests.length})
              </Button>
              <Button
                onClick={() => setShowIncomingRequests(true)}
                className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
              >
                <CheckCircle2 className="h-4 w-4" />
                Received ({incomingRequests.length})
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Companies</p>
                  <p className="text-2xl font-bold text-gray-900">{analytics.totalCompanies || companies.length}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <Handshake className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Active Collaborations</p>
                  <p className="text-2xl font-bold text-gray-900">{analytics.activeCollaborations || 0}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <Clock className="h-5 w-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Pending Requests</p>
                  <p className="text-2xl font-bold text-gray-900">{pendingRequests.length}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Success Rate</p>
                  <p className="text-2xl font-bold text-gray-900">{analytics.successRate || '85%'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex-1 min-w-64">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search companies, domains, or specializations..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                  />
                </div>
              </div>
              
              <select
                value={industryFilter}
                onChange={(e) => setIndustryFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
              >
                <option value="">All Industries</option>
                {industries.map(industry => (
                  <option key={industry} value={industry || ''}>{industry}</option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
              >
                <option value="">All Status</option>
                <option value="Active">Active</option>
                <option value="Pending">Pending</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <span className="text-red-800">{error}</span>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600">Loading companies...</span>
          </div>
        )}

        {/* Companies Grid */}
        {!loading && (
          <div className="flex gap-6 overflow-x-auto pb-4">
            {filtered.map(company => (
              <div key={company._id} className="bg-white rounded-xl shadow-sm border border-gray-200 w-96 flex-shrink-0 min-h-[600px] flex flex-col hover:shadow-lg transition-shadow">
                {/* Company Header */}
                <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6 text-white rounded-t-xl">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-xl truncate">{company.companyName}</h3>
                      {(company as any).domain && (
                        <p className="text-blue-100 text-sm mt-1 truncate">{(company as any).domain}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 ml-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        company.collaborationStatus === 'Active' ? 'bg-green-500/20 text-green-100' :
                        company.collaborationStatus === 'Pending' ? 'bg-yellow-500/20 text-yellow-100' :
                        'bg-gray-500/20 text-gray-100'
                      }`}>
                        {company.collaborationStatus || 'Active'}
                      </span>
                    </div>
                  </div>
                  
                  {/* Rating and Industry */}
                  <div className="flex items-center justify-between">
                    {company.trustScore && (
                      <div className="flex items-center gap-2">
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className={`h-4 w-4 ${
                                i < (company.trustScore || 0) ? 'text-yellow-300 fill-current' : 'text-gray-300'
                              }`} 
                            />
                          ))}
                        </div>
                        <span className="text-sm font-medium">{company.trustScore}/5</span>
                      </div>
                    )}
                    {company.industryType && (
                      <div className="flex items-center gap-1 text-sm">
                        <Briefcase className="h-4 w-4" />
                        <span className="truncate">{company.industryType}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Company Details */}
                <div className="flex-1 p-6 space-y-6 overflow-y-auto">
                  {/* Specializations */}
                  {company.specializations && company.specializations.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-3">Specializations</h4>
                      <div className="flex flex-wrap gap-2">
                        {company.specializations.slice(0, 4).map((spec, index) => (
                          <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                            {spec}
                          </span>
                        ))}
                        {company.specializations.length > 4 && (
                          <span className="px-3 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                            +{company.specializations.length - 4} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Contact Information */}
                  {(company as any).contacts && (company as any).contacts.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-3">Contact</h4>
                      <div className="space-y-2">
                        {(company as any).contacts.slice(0, 2).map((contact: any, index: number) => (
                          <div key={index} className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 rounded-lg p-2">
                            <Mail className="h-3 w-3 text-gray-400" />
                            <span className="truncate">{contact.email}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Company Stats */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-3">Company Info</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Total Employees</span>
                        <span className="font-medium">{company.totalEmployees || 0}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Available</span>
                        <span className="font-medium text-green-600">{company.availableEmployees || 0}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Active Projects</span>
                        <span className="font-medium">{company.activeProjects?.length || 0}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="p-6 border-t border-gray-100">
                  <div className="space-y-3">
                    {/* Primary Action */}
                    <Button
                      onClick={() => handleSendRequest(company)}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg flex items-center justify-center gap-2 font-medium"
                    >
                      <Handshake className="h-4 w-4" />
                      Send Collaboration Request
                    </Button>
                    
                    {/* Secondary Actions */}
                    <div className="flex gap-2">
                      <Button
                        onClick={() => {/* View details */}}
                        className="flex-1 px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm rounded-lg transition-colors"
                      >
                        View Details
                      </Button>
                      <Button
                        onClick={() => {/* Contact */}}
                        className="flex-1 px-3 py-2 bg-green-100 hover:bg-green-200 text-green-700 text-sm rounded-lg transition-colors"
                      >
                        Contact
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filtered.length === 0 && (
          <div className="text-center py-12">
            <Building2 className="h-16 w-16 mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Companies Found</h3>
            <p className="text-gray-500 mb-6">
              {searchQuery || industryFilter || statusFilter 
                ? 'Try adjusting your search criteria' 
                : 'Add your first partner company to get started'
              }
            </p>
            {isAdmin && (
              <Button
                onClick={() => setShowAdd(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Company
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      <PartnerCompanyModal 
        open={showAdd} 
        onClose={() => setShowAdd(false)} 
        onSubmit={async (input) => {
          await networkService.addCompany({
            name: input.name,
            domain: input.domain,
            specializations: input.specializations,
            industryType: input.industryType,
          })
          await loadAll()
        }} 
      />

      <CollaborationRequestModal 
        open={!!target} 
        target={target} 
        projects={pendingProjects} 
        onClose={() => setTarget(null)} 
        onSubmit={async (input) => {
          await collaborationService.create({
            targetCompanyId: input.targetCompanyId,
            projectId: input.projectId,
            skillsRequired: input.requestedSkills,
            priority: input.priority,
            message: input.description,
            proposedDuration: input.duration,
            proposedBudget: input.proposedBudget,
            deadline: input.deadline,
          })
          await loadAll()
          await loadPendingRequests()
        }} 
      />

      {/* Pending Requests Modal */}
      {showPendingRequests && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Pending Collaboration Requests</h3>
              <button
                onClick={() => setShowPendingRequests(false)}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-4">
              {pendingRequests.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Handshake className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                  <p className="text-sm">No pending requests</p>
                </div>
              ) : (
                pendingRequests.map(request => (
                  <div key={request._id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">{request.projectId?.name || 'Project'}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        request.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                        request.status === 'Approved' ? 'bg-green-100 text-green-800' :
                        request.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {request.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{request.message}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span>Priority: {request.priority}</span>
                      {request.deadline && <span>Deadline: {new Date(request.deadline).toLocaleDateString()}</span>}
                      {request.proposedBudget && <span>Budget: ${request.proposedBudget}</span>}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
      {/* Incoming Requests Modal */}
      {showIncomingRequests && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Incoming Collaboration Requests</h3>
              <button
                onClick={() => setShowIncomingRequests(false)}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-4">
              {incomingRequests.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <CheckCircle2 className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                  <p className="text-sm">No incoming requests</p>
                </div>
              ) : (
                incomingRequests.map(request => (
                  <div key={request._id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-medium text-gray-900">{request.projectId?.name || 'Project'}</h4>
                        <p className="text-sm text-gray-600">From: {request.requestingCompanyId?.name || 'Company'}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        request.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                        request.status === 'Approved' ? 'bg-green-100 text-green-800' :
                        request.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {request.status}
                      </span>
                    </div>
                    
                    <div className="mb-3">
                      <p className="text-sm text-gray-700 mb-2">{request.message}</p>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span>Priority: {request.priority}</span>
                        {request.deadline && <span>Deadline: {new Date(request.deadline).toLocaleDateString()}</span>}
                        {request.proposedBudget && <span>Budget: ${request.proposedBudget}</span>}
                      </div>
                    </div>

                    {request.status === 'Pending' && (
                      <div className="flex items-center gap-2 pt-3 border-t">
                        <Button
                          onClick={() => handleAcceptRequest(request._id)}
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Accept
                        </Button>
                        <Button
                          onClick={() => handleRejectRequest(request._id)}
                          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                        >
                          <AlertCircle className="h-4 w-4" />
                          Reject
                        </Button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
