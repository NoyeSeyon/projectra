import React, { useEffect, useState } from 'react'
import { api, getErrorMessage } from '../../services/api'
import { Link } from 'react-router-dom'
import { useAuth } from '../../state/AuthContext'
import {
  Plus,
  FolderOpen,
  Calendar,
  Users,
  Clock,
  CheckCircle2,
  AlertCircle,
  MoreVertical,
  Edit3,
  Trash2,
  Eye,
  TrendingUp,
  BarChart3,
  Settings,
  Search,
  Filter,
  Grid,
  List,
  Star,
  Archive
} from 'lucide-react'

export default function ProjectsPage() {
  const [projects, setProjects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deletingProjectId, setDeletingProjectId] = useState<string | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<{id: string, name: string} | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  const { user } = useAuth()
  const isPM = user?.role === 'ProjectManager'
  const isAdmin = user?.role === 'Admin'

  const fetchProjects = async () => {
    setLoading(true)
    setError(null)
    try {
      const { data } = await api.get('/projects')
      setProjects(data.projects || [])
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchProjects() }, [])

  const createProject = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.post('/projects', { name, description })
      setName('')
      setDescription('')
      setShowCreateModal(false)
      await fetchProjects()
    } catch (err) {
      alert(getErrorMessage(err))
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Planning': return 'bg-blue-100 text-blue-800'
      case 'In Progress': return 'bg-yellow-100 text-yellow-800'
      case 'On Hold': return 'bg-orange-100 text-orange-800'
      case 'Completed': return 'bg-green-100 text-green-800'
      case 'Cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Planning': return <Clock className="h-4 w-4" />
      case 'In Progress': return <TrendingUp className="h-4 w-4" />
      case 'On Hold': return <AlertCircle className="h-4 w-4" />
      case 'Completed': return <CheckCircle2 className="h-4 w-4" />
      case 'Cancelled': return <Archive className="h-4 w-4" />
      default: return <FolderOpen className="h-4 w-4" />
    }
  }

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.description?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || project.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const handleDeleteProject = async (projectId: string) => {
    setDeletingProjectId(projectId)
    try {
      await api.delete(`/projects/${projectId}`)
      await fetchProjects()
      setShowDeleteConfirm(null)
      alert('Project deleted successfully!')
    } catch (err) {
      alert(getErrorMessage(err))
    } finally {
      setDeletingProjectId(null)
    }
  }

  const confirmDelete = (project: any) => {
    setShowDeleteConfirm({ id: project._id, name: project.name })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-6 overflow-x-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <FolderOpen className="h-8 w-8 text-blue-600" />
                My Projects
              </h1>
              <p className="text-gray-600 mt-2">
                Manage and track all your projects in one place
              </p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors shadow-lg"
            >
              <Plus className="h-5 w-5" />
              Create Project
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-600">Total Projects</p>
                <p className="text-xl font-bold text-gray-900">{projects.length}</p>
              </div>
              <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <FolderOpen className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-600">In Progress</p>
                <p className="text-xl font-bold text-gray-900">
                  {projects.filter(p => p.status === 'In Progress').length}
                </p>
              </div>
              <div className="h-10 w-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-yellow-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-600">Completed</p>
                <p className="text-xl font-bold text-gray-900">
                  {projects.filter(p => p.status === 'Completed').length}
                </p>
              </div>
              <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-600">On Hold</p>
                <p className="text-xl font-bold text-gray-900">
                  {projects.filter(p => p.status === 'On Hold').length}
                </p>
              </div>
              <div className="h-10 w-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search projects..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              >
                <option value="all">All Status</option>
                <option value="Planning">Planning</option>
                <option value="In Progress">In Progress</option>
                <option value="On Hold">On Hold</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
              >
                <Grid className="h-5 w-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
              >
                <List className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Projects Grid/List */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <p className="text-red-800">{error}</p>
            </div>
          </div>
        )}

        {filteredProjects.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <FolderOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No projects found</h3>
            <p className="text-gray-600 mb-6">
              {searchQuery || statusFilter !== 'all'
                ? 'Try adjusting your search or filter criteria.'
                : 'Get started by creating your first project.'}
            </p>
            {!searchQuery && statusFilter === 'all' && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors mx-auto"
              >
                <Plus className="h-5 w-5" />
                Create Your First Project
              </button>
            )}
          </div>
        ) : (
          // ✅ FLEX WRAP: cards flow to next rows (no horizontal overflow)
          <div className={viewMode === 'grid' ? '-m-2 flex flex-wrap' : 'space-y-4'}>
            {filteredProjects.map(project => (
              <div
                key={project._id}
                className={viewMode === 'grid'
                  ? 'p-2 w-full sm:w-1/2 lg:w-1/3 xl:w-1/4' // 1/2/3/4 columns responsively
                  : ''}
              >
                <div
                  className={`min-w-0 h-full bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow ${
                    viewMode === 'list' ? 'p-6' : 'p-3'
                  }`}
                >
                  {viewMode === 'grid' ? (
                    <>
                      <div className="mb-2">
                        <h3 className="text-sm font-semibold text-gray-900 mb-1 line-clamp-1">
                          {project.name}
                        </h3>
                        <p className="text-gray-600 text-xs line-clamp-1 mb-2">
                          {project.description || 'No description'}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mb-2">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
                          {getStatusIcon(project.status)}
                          {project.status}
                        </span>
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <Calendar className="h-3 w-3" />
                          {new Date(project.createdAt).toLocaleDateString()}
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        {isPM && (
                          <Link
                            to={`/pm/projects/${project._id}`}
                            className="text-blue-600 hover:text-blue-700 text-xs font-medium flex items-center gap-1"
                          >
                            <Eye className="h-3 w-3" />
                            Manage
                          </Link>
                        )}
                        {(isPM || isAdmin) && (
                          <button
                            onClick={() => confirmDelete(project)}
                            disabled={deletingProjectId === project._id}
                            className="text-red-600 hover:text-red-700 text-xs font-medium flex items-center gap-1 disabled:opacity-50"
                          >
                            <Trash2 className="h-3 w-3" />
                            {deletingProjectId === project._id ? 'Deleting...' : 'Delete'}
                          </button>
                        )}
                      </div>
                    </>
                  ) : (
                    // List view
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-4">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {project.name}
                          </h3>
                          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
                            {getStatusIcon(project.status)}
                            {project.status}
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm mt-1">
                          {project.description || 'No description provided'}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-sm text-gray-500">
                          {new Date(project.createdAt).toLocaleDateString()}
                        </div>
                        {isPM && (
                          <Link
                            to={`/pm/projects/${project._id}`}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
                          >
                            <Eye className="h-4 w-4" />
                            Manage
                          </Link>
                        )}
                        {(isPM || isAdmin) && (
                          <button
                            onClick={() => confirmDelete(project)}
                            disabled={deletingProjectId === project._id}
                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors disabled:opacity-50"
                          >
                            <Trash2 className="h-4 w-4" />
                            {deletingProjectId === project._id ? 'Deleting...' : 'Delete'}
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create Project Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Plus className="h-5 w-5 text-blue-600" />
                  Create New Project
                </h3>
              </div>
              <form onSubmit={createProject} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Project Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter project name"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    placeholder="Enter project description"
                    rows={3}
                  />
                </div>
                <div className="flex items-center gap-4 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg transition-colors"
                  >
                    Create Project
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-red-600 flex items-center gap-2">
                  <AlertCircle className="h-5 w-5" />
                  Delete Project
                </h3>
              </div>
              <div className="p-6">
                <p className="text-gray-600 mb-6">
                  Are you sure you want to delete the project <strong>"{showDeleteConfirm.name}"</strong>?
                  This action cannot be undone and will permanently remove the project and all its data.
                </p>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => handleDeleteProject(showDeleteConfirm.id)}
                    disabled={deletingProjectId === showDeleteConfirm.id}
                    className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-4 py-3 rounded-lg transition-colors"
                  >
                    {deletingProjectId === showDeleteConfirm.id ? 'Deleting...' : 'Delete Project'}
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(null)}
                    disabled={deletingProjectId === showDeleteConfirm.id}
                    className="px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
