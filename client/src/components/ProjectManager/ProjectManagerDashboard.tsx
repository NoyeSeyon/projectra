import React, { useEffect, useState } from 'react'
import { projectManagerService } from '../../services/projectManagerService'
import { api } from '../../services/api'
import { useAuth } from '../../state/AuthContext'
import { 
  Plus, 
  Clock, 
  UserPlus, 
  RefreshCw, 
  MoreHorizontal,
  Calendar,
  Users,
  CheckCircle2,
  AlertTriangle,
  BarChart3,
  Settings,
  Filter,
  Search,
  Bell,
  Star,
  Eye,
  Edit3,
  Trash2,
  Archive,
  Tag,
  MessageSquare,
  Paperclip,
  User,
  ExternalLink
} from 'lucide-react'
import AddMemberModal from './modals/AddMemberModal'
import CreateMainTaskModal from './modals/CreateMainTaskModal'
import { DndContext, DragEndEvent, DragStartEvent, DragOverlay, closestCenter, PointerSensor, useSensor, useSensors, useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useNavigate } from 'react-router-dom'

const statusColumns = [
  { id: 'Not Started', title: 'Planning', color: 'bg-purple-100 text-purple-800', icon: '📋' },
  { id: 'In Progress', title: 'In Progress', color: 'bg-blue-100 text-blue-800', icon: '🚀' },
  { id: 'Completed', title: 'Completed', color: 'bg-green-100 text-green-800', icon: '✅' },
  { id: 'On Hold', title: 'On Hold', color: 'bg-yellow-100 text-yellow-800', icon: '⏸️' },
]

// Droppable Column Component
const DroppableColumn: React.FC<{ 
  id: string; 
  title: string; 
  color: string; 
  icon: string; 
  tasks: any[]; 
  updatingTaskId: string | null;
  isCreatingTask: boolean;
  onAddTask: (columnId: string) => void;
}> = ({ id, title, color, icon, tasks, updatingTaskId, isCreatingTask, onAddTask }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: id,
  })

  return (
    <div
      ref={setNodeRef}
      className={`bg-white/90 backdrop-blur-sm rounded-xl shadow-md border border-gray-200 w-80 flex-shrink-0 min-h-[600px] flex flex-col hover:shadow-lg transition-shadow ${
        isOver ? 'bg-blue-50 border-blue-300 shadow-lg' : ''
      }`}
    >
      {/* Enhanced Column Header */}
      <div className="p-5 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-md">
              <span className="text-white text-lg">{icon}</span>
            </div>
            <div>
              <h2 className="font-bold text-gray-900 text-lg">{title}</h2>
              <p className="text-xs text-gray-500">{tasks.length} tasks</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onAddTask(id)}
              className="h-8 w-8 bg-blue-100 hover:bg-blue-200 text-blue-600 rounded-lg flex items-center justify-center transition-colors"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button className="h-8 w-8 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg flex items-center justify-center transition-colors">
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Enhanced Tasks */}
      <div className="flex-1 p-5 space-y-4 overflow-y-auto">
        {/* Loading indicator for Planning column when creating task */}
        {id === 'Not Started' && isCreatingTask && (
          <div className="text-center py-6">
            <div className="inline-flex items-center space-x-3 text-blue-600 bg-blue-50 px-4 py-2 rounded-lg">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
              <span className="text-sm font-medium">Creating task...</span>
            </div>
          </div>
        )}
        
        <SortableContext items={tasks.map(task => task._id)} strategy={verticalListSortingStrategy}>
          {tasks.length ? (
            tasks.map((task) => (
              <SortableTask key={task._id} task={task} updatingTaskId={updatingTaskId} />
            ))
          ) : (
            <div className="text-center py-12">
              <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl text-gray-400">{icon}</span>
              </div>
              <p className="text-gray-500 text-sm mb-4">No tasks in this column</p>
              <button
                onClick={() => onAddTask(id)}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-lg transition-colors"
              >
                Add your first task
              </button>
            </div>
          )}
        </SortableContext>
      </div>
    </div>
  )
}

// Sortable Task Component
const SortableTask: React.FC<{ task: any; updatingTaskId: string | null }> = ({ task, updatingTaskId }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task._id })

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

  const getPriorityIcon = (priority: string) => {
    const icons: Record<string, string> = {
      High: '🔴',
      Medium: '🟡',
      Low: '🟢',
    }
    return icons[priority] || '⚪'
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`bg-white rounded-xl border border-gray-200 p-4 cursor-pointer hover:shadow-lg transition-all duration-200 shadow-sm ${
        isDragging ? 'shadow-2xl rotate-2 opacity-50 scale-105' : ''
      } ${updatingTaskId === task._id ? 'opacity-50' : ''}`}
    >
      {/* Enhanced Task Header */}
      <div className="flex items-start justify-between mb-3">
        <h3 className="font-semibold text-gray-900 text-sm leading-tight">{task.taskName}</h3>
        <div className="flex items-center space-x-1">
          {updatingTaskId === task._id ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          ) : (
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(task.priority)} shadow-sm`}>
              {getPriorityIcon(task.priority)}
            </span>
          )}
        </div>
      </div>

      {/* Enhanced Task Description */}
      {task.taskDescription && (
        <p className="text-xs text-gray-600 mb-3 line-clamp-2 bg-gray-50 p-2 rounded-lg">{task.taskDescription}</p>
      )}

      {/* Enhanced Task Footer */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center space-x-3">
          {/* Due Date */}
          {task.dueDate && (
            <div className="flex items-center space-x-1 bg-blue-50 px-2 py-1 rounded-full">
              <Calendar className="h-3 w-3 text-blue-600" />
              <span className="text-blue-700 font-medium">{new Date(task.dueDate).toLocaleDateString()}</span>
            </div>
          )}

          {/* Subtasks */}
          {task.subTasks?.length > 0 && (
            <div className="flex items-center space-x-1 bg-green-50 px-2 py-1 rounded-full">
              <CheckCircle2 className="h-3 w-3 text-green-600" />
              <span className="text-green-700 font-medium">{task.subTasks.length}</span>
            </div>
          )}
        </div>

        {/* Enhanced Assignee */}
        <div className="flex items-center space-x-1">
          {task.assigneeId ? (
            <>
              <div className="h-6 w-6 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center text-white text-xs font-semibold shadow-sm">
                {(task.assigneeId.firstName?.[0] || task.assigneeId.email?.[0] || 'U').toUpperCase()}
              </div>
              <span className="text-xs font-medium text-gray-700">{task.assigneeId.firstName}</span>
            </>
          ) : (
            <div className="h-6 w-6 bg-gray-200 rounded-full flex items-center justify-center">
              <User className="h-3 w-3 text-gray-400" />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const ProjectManagerBoard: React.FC<{ projectId: string }> = ({ projectId }) => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [project, setProject] = useState<any>(null)
  const [tasksByStatus, setTasksByStatus] = useState<Record<string, any[]>>({})
  const [workloadAnalysis, setWorkloadAnalysis] = useState<any[]>([])
  const [showAddMemberPanel, setShowAddMemberPanel] = useState(false)
  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isCreatingTask, setIsCreatingTask] = useState(false)
  const [selectedColumn, setSelectedColumn] = useState<string | null>(null)
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null)
  const [lastMovedTask, setLastMovedTask] = useState<{taskName: string, fromStatus: string, toStatus: string} | null>(null)
  const [activeTask, setActiveTask] = useState<any>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  // Helper functions
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString()
  }

  const getTotalTasks = () => {
    return Object.values(tasksByStatus).reduce((total, tasks) => total + tasks.length, 0)
  }

  const getCompletedTasks = () => {
    return tasksByStatus['Completed']?.length || 0
  }

  const getCompletionPercentage = () => {
    const total = getTotalTasks()
    const completed = getCompletedTasks()
    return total > 0 ? Math.round((completed / total) * 100) : 0
  }

  const handleEditTeam = async () => {
    try {
      // Check if there are any teams for this project
      const { data: teamsData } = await api.get('/teams')
      const projectTeams = teamsData.teams?.filter((team: any) => team.projectId === projectId) || []
      
      console.log('Existing teams for project:', projectTeams.length)
      
      if (projectTeams.length === 0) {
        // No teams exist for this project, create one automatically
        const teamName = `${project?.name || 'Project'} Team`
        console.log('Creating new team:', teamName)
        
        try {
          const { data: newTeamData } = await api.post('/teams', {
            name: teamName,
            description: `Team for ${project?.name || 'Project'} project`,
            projectId: projectId
          })
          
          console.log('Auto-created team:', newTeamData.team)
          
          // Add all workload analysis members to the new team
          if (newTeamData.team?._id && workloadAnalysis.length > 0) {
            try {
              // Get team leaders from project
              const teamLeaderIds = project?.teamLeaders?.map((leader: any) => leader._id || leader) || []
              console.log('Team leaders from project:', teamLeaderIds)
              
              for (const member of workloadAnalysis) {
                // Check if this member is a team leader
                const isTeamLeader = teamLeaderIds.includes(member.member._id) || member.member.role === 'ProjectManager'
                const role = isTeamLeader ? 'Manager' : 'Member'
                
                await api.post(`/teams/${newTeamData.team._id}/members`, {
                  userIds: [member.member._id],
                  role: role
                })
                console.log(`Added ${member.member._id} as ${role} (isTeamLeader: ${isTeamLeader})`)
              }
            } catch (memberError) {
              console.error('Failed to add workload members to team:', memberError)
            }
          } else if (newTeamData.team?._id && user?.id) {
            // Fallback: Add the current user (project manager) as the team leader
            try {
              await api.post(`/teams/${newTeamData.team._id}/members`, {
                userIds: [user.id],
                role: 'Manager'
              })
              console.log('Added project manager as team leader')
            } catch (memberError) {
              console.error('Failed to add project manager as team leader:', memberError)
            }
          }
        } catch (teamCreationError) {
          console.error('Failed to create team:', teamCreationError)
          // Continue to navigation even if team creation fails
        }
      } else {
        console.log('Teams already exist for project, skipping creation')
        
        // Sync project team members to the existing team
        if (projectTeams.length > 0 && workloadAnalysis.length > 0) {
          const team = projectTeams[0] // Use the first team
          console.log('Syncing project members to team:', team._id)
          console.log('Workload analysis members:', workloadAnalysis)
          
          try {
            // Get current team members
            const { data: currentTeamMembers } = await api.get(`/teams/${team._id}/members`)
            const currentMemberIds = currentTeamMembers.members?.map((m: any) => m.userId._id) || []
            console.log('Current team members:', currentMemberIds)
            
            // Get team leaders from project
            const teamLeaderIds = project?.teamLeaders?.map((leader: any) => leader._id || leader) || []
            console.log('Team leaders from project:', teamLeaderIds)
            
            // Add project team members who aren't already in the team
            const membersToAdd = workloadAnalysis.filter((member: any) => 
              !currentMemberIds.includes(member.member._id)
            )
            console.log('Members to add:', membersToAdd)
            
            // Update roles for existing members
            const membersToUpdate = workloadAnalysis.filter((member: any) => 
              currentMemberIds.includes(member.member._id)
            )
            
            if (membersToAdd.length > 0) {
              console.log('Adding project members to team:', membersToAdd.length)
              
              for (const member of membersToAdd) {
                try {
                  // Check if this member is a team leader
                  const isTeamLeader = teamLeaderIds.includes(member.member._id) || member.member.role === 'ProjectManager'
                  const role = isTeamLeader ? 'Manager' : 'Member'
                  
                  await api.post(`/teams/${team._id}/members`, {
                    userIds: [member.member._id],
                    role: role
                  })
                  console.log(`Added ${member.member._id} as ${role} (isTeamLeader: ${isTeamLeader})`)
                } catch (memberError) {
                  console.error(`Failed to add member ${member.member._id}:`, memberError)
                }
              }
            }
            
            // Update roles for existing members
            if (membersToUpdate.length > 0) {
              console.log('Updating roles for existing members:', membersToUpdate.length)
              
              for (const member of membersToUpdate) {
                try {
                  // Check if this member is a team leader
                  const isTeamLeader = teamLeaderIds.includes(member.member._id) || member.member.role === 'ProjectManager'
                  const newRole = isTeamLeader ? 'Manager' : 'Member'
                  
                  await api.put(`/teams/${team._id}/members/${member.member._id}`, {
                    role: newRole
                  })
                  console.log(`Updated ${member.member._id} role to ${newRole} (isTeamLeader: ${isTeamLeader})`)
                } catch (updateError) {
                  console.error(`Failed to update member ${member.member._id}:`, updateError)
                }
              }
            }
          } catch (syncError) {
            console.error('Failed to sync project members to team:', syncError)
          }
        } else {
          console.log('No project team members found or no teams found')
          console.log('Project teams:', projectTeams.length)
          console.log('Workload analysis members:', workloadAnalysis.length)
        }
      }
      
      // Navigate to members page with project filter
      navigate(`/members?projectId=${projectId}`)
    } catch (error) {
      console.error('Failed to handle edit team:', error)
      // Still navigate even if team creation fails
      navigate(`/members?projectId=${projectId}`)
    }
  }

  useEffect(() => {
    fetchProjectData()
  }, [projectId])

  const fetchProjectData = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const [overview, workload] = await Promise.all([
        projectManagerService.getProjectOverview(projectId),
        projectManagerService.getWorkloadAnalysis(projectId),
      ])
      setProject(overview.project)
      setWorkloadAnalysis(workload.workloadAnalysis || [])

      // Debug: Log the project data
      console.log('Project data:', overview.project)
      console.log('Main tasks:', overview.project.mainTasks)

      // Group tasks by status
      const grouped: Record<string, any[]> = {}
      overview.project.mainTasks?.forEach((task: any) => {
        const status = task.status || 'Not Started'
        if (!grouped[status]) grouped[status] = []
        grouped[status].push(task)
      })
      console.log('Grouped tasks:', grouped)
      console.log('Tasks by status:', grouped)
      setTasksByStatus(grouped)
    } catch (err: any) {
      console.error('Failed to fetch project data:', err)
      setError(err?.response?.data?.message || err?.message || 'Failed to load project')
      setProject(null)
    }
    setIsLoading(false)
  }

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    console.log('Drag started:', active.id)
    setActiveTask(active.data.current)
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    console.log('Drag ended:', { active: active.id, over: over?.id })
    
    if (!over) {
      console.log('No drop target')
      setActiveTask(null)
      return
    }

    const taskId = active.id as string
    const newStatus = over.id as string
    
    // Find the task and its current status
    let currentStatus = ''
    let task = null
    for (const [status, tasks] of Object.entries(tasksByStatus)) {
      const foundTask = tasks.find(t => t._id === taskId)
      if (foundTask) {
        currentStatus = status
        task = foundTask
        break
      }
    }

    if (!task || currentStatus === newStatus) {
      console.log('No task found or same status')
      setActiveTask(null)
      return
    }

    console.log('Moving task:', { taskId, from: currentStatus, to: newStatus })

    // Optimistic update
    const newTasksByStatus = { ...tasksByStatus }
    
    // Remove from current status
    newTasksByStatus[currentStatus] = newTasksByStatus[currentStatus].filter(t => t._id !== taskId)
    
    // Add to new status
    if (!newTasksByStatus[newStatus]) {
      newTasksByStatus[newStatus] = []
    }
    newTasksByStatus[newStatus].push({
      ...task,
      status: newStatus
    })
    
    setTasksByStatus(newTasksByStatus)

    // Update on backend
    setUpdatingTaskId(taskId)
    try {
      await projectManagerService.updateTaskStatus(taskId, newStatus)
      console.log('Task status updated successfully:', { taskId, newStatus })
      
      // Show success message
      setLastMovedTask({
        taskName: task.taskName,
        fromStatus: currentStatus,
        toStatus: newStatus
      })
      
      // Clear success message after 3 seconds
      setTimeout(() => setLastMovedTask(null), 3000)
    } catch (err) {
      console.error('Failed to update task status:', err)
      // Revert on error by refetching data
      fetchProjectData()
    } finally {
      setUpdatingTaskId(null)
      setActiveTask(null)
    }
  }

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      High: 'bg-red-500 text-white',
      Medium: 'bg-yellow-500 text-white',
      Low: 'bg-green-500 text-white',
    }
    return colors[priority] || 'bg-gray-500 text-white'
  }

  const getPriorityIcon = (priority: string) => {
    const icons: Record<string, string> = {
      High: '🔴',
      Medium: '🟡',
      Low: '🟢',
    }
    return icons[priority] || '⚪'
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Loading Project</h3>
          <p className="text-gray-600">Please wait while we fetch your project data...</p>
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
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Project</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchProjectData}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Project Not Found</h3>
          <p className="text-gray-600">The project you're looking for doesn't exist or you don't have access to it.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Enhanced Header */}
      <header className="bg-white/90 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Project Info */}
            <div className="flex items-center space-x-4">
              <div className="h-12 w-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-xl">📋</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{project.projectName}</h1>
                <p className="text-sm text-gray-600">Project Management Board</p>
              </div>
            </div>

            {/* Enhanced Stats */}
            <div className="hidden lg:flex items-center space-x-8">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{getTotalTasks()}</div>
                <div className="text-xs text-gray-500 font-medium">Total Tasks</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{getCompletedTasks()}</div>
                <div className="text-xs text-gray-500 font-medium">Completed</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{getCompletionPercentage()}%</div>
                <div className="text-xs text-gray-500 font-medium">Progress</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{workloadAnalysis.length}</div>
                <div className="text-xs text-gray-500 font-medium">Team Members</div>
              </div>
            </div>

            {/* Enhanced Actions */}
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowAddMemberPanel(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg hover:from-amber-600 hover:to-orange-600 transition-all duration-200 shadow-md hover:shadow-lg"
              >
                <UserPlus className="h-4 w-4" />
                <span className="hidden sm:inline font-medium">Add Member</span>
              </button>
              
              <button
                onClick={() => setShowCreateTaskModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-md hover:shadow-lg"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline font-medium">Create Task</span>
              </button>

              <button
                onClick={fetchProjectData}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <RefreshCw className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Success Notification */}
      {lastMovedTask && (
        <div className="bg-green-50 border-l-4 border-green-400 p-4 mx-4 mt-4 rounded-md shadow-sm">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CheckCircle2 className="h-5 w-5 text-green-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-green-700">
                <span className="font-medium">"{lastMovedTask.taskName}"</span> moved from <span className="font-medium">{lastMovedTask.fromStatus}</span> to <span className="font-medium">{lastMovedTask.toStatus}</span>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Team Members Bar */}
      {workloadAnalysis.length > 0 && (
        <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="h-8 w-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <Users className="h-4 w-4 text-white" />
                </div>
                <span className="text-sm font-semibold text-gray-700">Team Members</span>
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">{workloadAnalysis.length}</span>
              </div>
              <div className="flex items-center space-x-3">
                {workloadAnalysis.slice(0, 6).map((member: any) => (
                  <div key={member.member._id} className="flex items-center space-x-2 group">
                    <div className="h-9 w-9 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-semibold shadow-md group-hover:shadow-lg transition-shadow">
                      {(member.member.firstName?.[0] || member.member.email?.[0] || 'U').toUpperCase()}
                    </div>
                    <span className="text-sm text-gray-600 font-medium hidden sm:block">{member.member.firstName}</span>
                  </div>
                ))}
                {workloadAnalysis.length > 6 && (
                  <div className="h-9 w-9 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 text-sm font-semibold shadow-md">
                    +{workloadAnalysis.length - 6}
                  </div>
                )}
                {/* Edit Team Button */}
                <button
                  onClick={handleEditTeam}
                  className="ml-4 px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 hover:border-blue-300 transition-colors flex items-center space-x-1"
                  title="Edit Team"
                >
                  <Edit3 className="h-3 w-3" />
                  <span>Edit Team</span>
                  <ExternalLink className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Main Board */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-6 overflow-x-auto pb-6">
            {statusColumns.map(({ id, title, color, icon }) => (
              <DroppableColumn
                key={id}
                id={id}
                title={title}
                color={color}
                icon={icon}
                tasks={tasksByStatus[id] || []}
                updatingTaskId={updatingTaskId}
                isCreatingTask={isCreatingTask}
                onAddTask={(columnId) => {
                  setSelectedColumn(columnId)
                  setShowCreateTaskModal(true)
                }}
              />
            ))}
          </div>
          
          <DragOverlay>
            {activeTask ? (
              <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-2xl rotate-2 opacity-95 transform scale-105">
                <h3 className="font-semibold text-gray-900 text-sm">{activeTask.taskName}</h3>
                <p className="text-xs text-gray-600 mt-1">Moving task...</p>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Modals */}
      {showAddMemberPanel && (
        <AddMemberModal
          projectId={projectId}
          onClose={() => setShowAddMemberPanel(false)}
          onSuccess={() => {
            setShowAddMemberPanel(false)
            fetchProjectData()
          }}
          variant="panel"
        />
      )}

      {showCreateTaskModal && (
        <CreateMainTaskModal
          projectId={projectId}
          teamLeaders={project?.teamLeaders || []}
          onClose={() => {
            setShowCreateTaskModal(false)
            setSelectedColumn(null)
          }}
          onSuccess={() => {
            setShowCreateTaskModal(false)
            setSelectedColumn(null)
            setIsCreatingTask(true)
            // Add a small delay to ensure backend has processed the task
            setTimeout(() => {
              fetchProjectData()
              setIsCreatingTask(false)
            }, 500)
          }}
        />
      )}
    </div>
  )
}

export default ProjectManagerBoard