import React, { useEffect, useMemo, useState } from 'react'
import { DndContext, DragEndEvent, DragStartEvent, DragOverlay, closestCenter, PointerSensor, useSensor, useSensors, useDroppable, rectIntersection } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { api, getErrorMessage } from '../../services/api'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import { useAuth } from '../../state/AuthContext'
import { 
  Calendar, 
  Users, 
  CheckCircle2, 
  AlertTriangle, 
  BarChart3, 
  Settings, 
  MoreHorizontal,
  Clock,
  User,
  Plus
} from 'lucide-react'

const PROJECT_STATUS_COLUMNS = [
  { id: 'Planning', title: 'To Do', color: 'bg-gray-100 text-gray-800', icon: '📋', description: 'Projects that haven\'t started yet' },
  { id: 'In Progress', title: 'In Progress', color: 'bg-blue-100 text-blue-800', icon: '🚀', description: 'Projects currently being worked on' },
  { id: 'Completed', title: 'Done', color: 'bg-green-100 text-green-800', icon: '✅', description: 'Successfully completed projects' },
  { id: 'On Hold', title: 'Blocked', color: 'bg-red-100 text-red-800', icon: '🚫', description: 'Projects that are blocked or on hold' },
]

// Sortable Project Card Component
const SortableProjectCard: React.FC<{ project: any; updatingProjectId: string | null }> = ({ project, updatingProjectId }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: project._id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      High: 'bg-red-500 text-white',
      Medium: 'bg-yellow-500 text-white',
      Low: 'bg-green-500 text-white',
    }
    return colors[priority] || 'bg-gray-500 text-white'
  }

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'bg-green-500'
    if (progress >= 50) return 'bg-yellow-500'
    if (progress >= 20) return 'bg-orange-500'
    return 'bg-red-500'
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`bg-white rounded-lg border border-gray-200 p-4 cursor-pointer hover:shadow-md transition-all duration-200 ${
        isDragging ? 'shadow-lg rotate-2 opacity-50' : ''
      } ${updatingProjectId === project._id ? 'opacity-50' : ''}`}
    >
      {/* Project Header */}
      <div className="flex items-start justify-between mb-3">
        <h3 className="font-medium text-gray-900 text-sm leading-tight">{project.name}</h3>
        <div className="flex items-center space-x-2">
          {updatingProjectId === project._id ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          ) : (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  window.location.href = `/pm/projects/${project._id}`
                }}
                className="px-2 py-1 bg-blue-500 hover:bg-blue-600 text-white text-xs font-medium rounded transition-colors duration-200"
                title="Manage Project"
              >
                Manage
              </button>
              <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(project.priority || 'Medium')}`}>
                {project.priority || 'Medium'}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Project Description */}
      {project.description && (
        <p className="text-xs text-gray-600 mb-3 line-clamp-2">{project.description}</p>
      )}

      {/* Progress Bar */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
          <span>Progress</span>
          <span>{project.progress || 0}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className={`h-2 rounded-full ${getProgressColor(project.progress || 0)}`}
            style={{ width: `${project.progress || 0}%` }}
          ></div>
        </div>
      </div>

      {/* Project Footer */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center space-x-3">
          {/* Due Date */}
          {project.dueDate && (
            <div className="flex items-center space-x-1">
              <Calendar className="h-3 w-3" />
              <span>{new Date(project.dueDate).toLocaleDateString()}</span>
            </div>
          )}

          {/* Team Members */}
          {project.teamMembers?.length > 0 && (
            <div className="flex items-center space-x-1">
              <Users className="h-3 w-3" />
              <span>{project.teamMembers.length}</span>
            </div>
          )}

          {/* Tasks */}
          {project.totalTasks > 0 && (
            <div className="flex items-center space-x-1">
              <CheckCircle2 className="h-3 w-3" />
              <span>{project.totalTasks}</span>
            </div>
          )}
        </div>

        {/* Project Manager & Team Leader */}
        <div className="flex items-center space-x-2">
          {/* Project Manager */}
          {project.projectManager ? (
            <div className="flex items-center space-x-1" title={`Project Manager: ${project.projectManager.firstName} ${project.projectManager.lastName || ''}`}>
              <div className="h-5 w-5 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full flex items-center justify-center text-white text-xs font-semibold">
                {(project.projectManager.firstName?.[0] || project.projectManager.email?.[0] || 'P').toUpperCase()}
              </div>
              <span className="text-xs text-gray-600">PM</span>
            </div>
          ) : (
            <div className="h-5 w-5 bg-gray-200 rounded-full flex items-center justify-center" title="No Project Manager">
              <User className="h-3 w-3 text-gray-400" />
            </div>
          )}

          {/* Team Leader */}
          {project.teamLeaders && project.teamLeaders.length > 0 ? (
            <div className="flex items-center space-x-1" title={`Team Leader: ${project.teamLeaders[0].firstName} ${project.teamLeaders[0].lastName || ''}`}>
              <div className="h-5 w-5 bg-gradient-to-r from-blue-400 to-cyan-500 rounded-full flex items-center justify-center text-white text-xs font-semibold">
                {(project.teamLeaders[0].firstName?.[0] || project.teamLeaders[0].email?.[0] || 'T').toUpperCase()}
              </div>
              <span className="text-xs text-gray-600">TL</span>
            </div>
          ) : (
            <div className="h-5 w-5 bg-gray-200 rounded-full flex items-center justify-center" title="No Team Leader">
              <User className="h-3 w-3 text-gray-400" />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Droppable Column Component
const DroppableColumn: React.FC<{ 
  id: string; 
  title: string; 
  color: string; 
  icon: string; 
  description: string;
  projects: any[]; 
  updatingProjectId: string | null;
}> = ({ id, title, color, icon, description, projects, updatingProjectId }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: id,
  })

  // Debug logging
  React.useEffect(() => {
    if (isOver) {
      console.log(`Column "${title}" (${id}) is being dragged over`)
    }
  }, [isOver, title, id])

  return (
    <div
      className={`bg-white/80 backdrop-blur-sm rounded-xl shadow-sm border border-gray-200 w-80 flex-shrink-0 min-h-[600px] flex flex-col ${
        isOver ? 'bg-blue-50 border-blue-300' : ''
      }`}
    >
      {/* Column Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-lg">{icon}</span>
            <div>
              <h2 className="font-semibold text-gray-900">{title}</h2>
              <p className="text-xs text-gray-500">{description}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${color}`}>
              {projects.length}
            </span>
            <button className="p-1 text-gray-400 hover:text-gray-600 rounded">
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Projects */}
      <div 
        ref={setNodeRef}
        className="flex-1 p-4 space-y-3 overflow-y-auto min-h-[200px]"
        style={{ outline: isOver ? '2px dashed #3b82f6' : 'none' }}
      >
        <SortableContext items={projects.map(project => project._id)} strategy={verticalListSortingStrategy}>
          {projects.length ? (
            projects.map((project) => (
              <SortableProjectCard key={project._id} project={project} updatingProjectId={updatingProjectId} />
            ))
          ) : (
            <div className="text-center py-8">
              <div className="text-4xl mb-2">{icon}</div>
              <p className="text-gray-400 text-sm">No projects yet</p>
              <p className="text-gray-300 text-xs mt-1">{description}</p>
            </div>
          )}
        </SortableContext>
        
        {/* Invisible drop zone for empty columns */}
        {projects.length === 0 && (
          <div className="h-20 w-full" style={{ pointerEvents: 'none' }}></div>
        )}
      </div>
    </div>
  )
}

export default function BoardPage() {
  const { user } = useAuth()
  const [projects, setProjects] = useState<any[]>([])
  const [projectsByStatus, setProjectsByStatus] = useState<Record<string, any[]>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState('')
  const [updatingProjectId, setUpdatingProjectId] = useState<string | null>(null)
  const [activeProject, setActiveProject] = useState<any>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    setLoading(true)
    setError(null)
    try {
      const { data } = await api.get('/projects')
      const projectsData = data.projects || []
      setProjects(projectsData)

      // Group projects by status
      const grouped: Record<string, any[]> = {}
      PROJECT_STATUS_COLUMNS.forEach(col => {
        grouped[col.id] = []
      })
      
      projectsData.forEach((project: any) => {
        const status = project.status || 'Planning'
        if (grouped[status]) {
          grouped[status].push(project)
        } else {
          grouped['Planning'].push(project)
        }
      })
      
      setProjectsByStatus(grouped)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    console.log('Drag started:', active.id)
    setActiveProject(active.data.current)
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    console.log('=== DRAG END DEBUG ===')
    console.log('Active (dragged) ID:', active.id)
    console.log('Over (drop target) ID:', over?.id)
    console.log('Over data:', over?.data?.current)
    
    if (!over) {
      console.log('No drop target - drag cancelled')
      setActiveProject(null)
      return
    }

    const projectId = active.id as string
    let newStatus = over.id as string
    
    // Check if we're dropping on a column or on another project
    const validStatuses = PROJECT_STATUS_COLUMNS.map(col => col.id)
    console.log('Valid statuses:', validStatuses)
    console.log('Drop target ID:', newStatus)
    console.log('Is valid status?', validStatuses.includes(newStatus))
    
    // If we're not dropping on a valid status column, find the column that contains the target
    if (!validStatuses.includes(newStatus)) {
      console.log('Not dropping on column, finding column for project:', newStatus)
      // Find which column contains the target project
      for (const [status, projects] of Object.entries(projectsByStatus)) {
        if (projects.some(p => p._id === newStatus)) {
          newStatus = status
          console.log('Found column:', status)
          break
        }
      }
    }
    
    // Validate that we have a valid status
    if (!validStatuses.includes(newStatus)) {
      console.log('Invalid drop target:', newStatus)
      setActiveProject(null)
      return
    }
    
    console.log('Final new status:', newStatus)
    
    // Find the project and its current status
    let currentStatus = ''
    let project = null
    for (const [status, projects] of Object.entries(projectsByStatus)) {
      const foundProject = projects.find(p => p._id === projectId)
      if (foundProject) {
        currentStatus = status
        project = foundProject
        break
      }
    }

    if (!project || currentStatus === newStatus) {
      console.log('No project found or same status')
      setActiveProject(null)
      return
    }

    console.log('Moving project:', { projectId, from: currentStatus, to: newStatus })

    // Optimistic update
    const newProjectsByStatus = { ...projectsByStatus }
    
    // Remove from current status
    newProjectsByStatus[currentStatus] = newProjectsByStatus[currentStatus].filter(p => p._id !== projectId)
    
    // Add to new status
    if (!newProjectsByStatus[newStatus]) {
      newProjectsByStatus[newStatus] = []
    }
    newProjectsByStatus[newStatus].push({
      ...project,
      status: newStatus
    })
    
    setProjectsByStatus(newProjectsByStatus)

    // Update on backend
    setUpdatingProjectId(projectId)
    try {
      console.log('Updating project status:', { projectId, newStatus })
      const response = await api.put(`/projects/${projectId}`, { status: newStatus })
      console.log('Project status updated successfully:', response.data)
      
      // Show success message
      alert(`Project "${project.name}" moved from ${currentStatus} to ${newStatus}`)
    } catch (err: any) {
      console.error('Failed to update project status:', err)
      console.error('Error details:', {
        message: err?.message,
        response: err?.response?.data,
        status: err?.response?.status
      })
      
      let errorMessage = 'Failed to update project status. Please try again.'
      if (err?.response?.data?.message) {
        errorMessage = err.response.data.message
      } else if (err?.message) {
        errorMessage = err.message
      }
      
      alert(`Error: ${errorMessage}`)
      // Revert on error by refetching data
      fetchProjects()
    } finally {
      setUpdatingProjectId(null)
      setActiveProject(null)
    }
  }

  const filteredProjects = useMemo(() => {
    const f = filter.trim().toLowerCase()
    if (!f) return projectsByStatus
    
    const filtered: Record<string, any[]> = {}
    Object.keys(projectsByStatus).forEach(status => {
      filtered[status] = projectsByStatus[status].filter(project => 
        project.name.toLowerCase().includes(f) || 
        (project.description && project.description.toLowerCase().includes(f))
      )
    })
    return filtered
  }, [projectsByStatus, filter])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Loading Projects Board</h3>
          <p className="text-gray-600">Please wait while we fetch your projects...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-100 flex items-center justify-center">
        <div className="text-center">
          <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="h-6 w-6 text-red-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Projects</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchProjects}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Board Info */}
            <div className="flex items-center space-x-4">
              <div className="h-10 w-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">📋</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Projects Board</h1>
                <p className="text-sm text-gray-500">Drag and drop projects between columns</p>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center space-x-3">
              <Input 
                placeholder="Filter projects..." 
                value={filter} 
                onChange={(e) => setFilter(e.target.value)}
                style={{ width: '200px' }}
              />
              <Button variant="secondary" onClick={fetchProjects}>
                <Clock className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Board */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <DndContext
          sensors={sensors}
          collisionDetection={rectIntersection}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-6 overflow-x-auto pb-4">
            {PROJECT_STATUS_COLUMNS.map(({ id, title, color, icon, description }) => (
              <DroppableColumn
                key={id}
                id={id}
                title={title}
                color={color}
                icon={icon}
                description={description}
                projects={filteredProjects[id] || []}
                updatingProjectId={updatingProjectId}
              />
            ))}
          </div>
          
          <DragOverlay>
            {activeProject ? (
              <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-lg rotate-2 opacity-90">
                <h3 className="font-medium text-gray-900 text-sm">{activeProject.name}</h3>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  )
}
