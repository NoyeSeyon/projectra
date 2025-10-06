import React, { useEffect, useState, useMemo } from 'react'
import { DndContext, DragEndEvent, DragStartEvent, DragOverlay, closestCenter, PointerSensor, useSensor, useSensors, useDroppable, rectIntersection } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { api, getErrorMessage } from '../../services/api'
import { useAuth } from '../../state/AuthContext'
import { Search, Filter, Plus, RefreshCw, Calendar, Users, CheckCircle2, AlertTriangle, Clock, User, MoreHorizontal, Edit3, Trash2 } from 'lucide-react'

const TASK_STATUS_COLUMNS = [
  { id: 'Not Started', title: 'To Do', color: 'bg-gray-100 text-gray-800', icon: '📋', description: 'Tasks that haven\'t started yet' },
  { id: 'In Progress', title: 'In Progress', color: 'bg-blue-100 text-blue-800', icon: '🚀', description: 'Tasks currently being worked on' },
  { id: 'Completed', title: 'Done', color: 'bg-green-100 text-green-800', icon: '✅', description: 'Successfully completed tasks' },
  { id: 'Blocked', title: 'Blocked', color: 'bg-red-100 text-red-800', icon: '🚫', description: 'Tasks that are blocked or on hold' },
]

// Sortable Task Card Component
const SortableTaskCard: React.FC<{ 
  task: any; 
  updatingTaskId: string | null;
  onEditTask: (task: any) => void;
  onDeleteTask: (taskId: string) => void;
}> = ({ task, updatingTaskId, onEditTask, onDeleteTask }) => {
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
      Critical: 'bg-red-500 text-white',
      High: 'bg-orange-500 text-white',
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

  const due = task.dueDate ? new Date(task.dueDate) : null
  const now = new Date()
  const isOverdue = due && due < now
  const isDueSoon = due && (due.getTime() - now.getTime()) < 86400000 * 2

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`bg-white rounded-lg border border-gray-200 p-4 cursor-pointer hover:shadow-md transition-all duration-200 ${
        isDragging ? 'shadow-lg rotate-2 opacity-50' : ''
      } ${updatingTaskId === task._id ? 'opacity-50' : ''}`}
    >
      {/* Task Header */}
      <div className="flex items-start justify-between mb-3">
        <h3 className="font-medium text-gray-900 text-sm leading-tight">{task.title}</h3>
        <div className="flex items-center space-x-2">
          {updatingTaskId === task._id ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          ) : (
            <>
              <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(task.priority || 'Medium')}`}>
                {task.priority || 'Medium'}
              </span>
              {/* Edit and Delete Actions */}
              <div className="flex items-center space-x-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onEditTask(task)
                  }}
                  className="p-1 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                  title="Edit Task"
                >
                  <Edit3 className="h-3 w-3" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onDeleteTask(task._id)
                  }}
                  className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                  title="Delete Task"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Task Description */}
      {task.description && (
        <p className="text-xs text-gray-600 mb-3 line-clamp-2">{task.description}</p>
      )}

      {/* Progress Bar */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
          <span>Progress</span>
          <span>{task.progress || 0}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className={`h-2 rounded-full ${getProgressColor(task.progress || 0)}`}
            style={{ width: `${task.progress || 0}%` }}
          ></div>
        </div>
      </div>

      {/* Task Footer */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center space-x-3">
          {/* Due Date */}
          {due && (
            <div className={`flex items-center space-x-1 ${isOverdue ? 'text-red-600' : isDueSoon ? 'text-orange-600' : ''}`}>
              <Calendar className="h-3 w-3" />
              <span>{due.toLocaleDateString()}</span>
            </div>
          )}

          {/* Assignees */}
          {task.assignees?.length > 0 && (
            <div className="flex items-center space-x-1">
              <Users className="h-3 w-3" />
              <span>{task.assignees.length}</span>
            </div>
          )}

          {/* Comments */}
          {task.comments?.length > 0 && (
            <div className="flex items-center space-x-1">
              <CheckCircle2 className="h-3 w-3" />
              <span>{task.comments.length}</span>
            </div>
          )}
        </div>

        {/* Company */}
        {task.companyName && (
          <div className="flex items-center space-x-1">
            <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
              {task.companyName}
            </span>
          </div>
        )}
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
  tasks: any[]; 
  updatingTaskId: string | null;
  onEditTask: (task: any) => void;
  onDeleteTask: (taskId: string) => void;
}> = ({ id, title, color, icon, description, tasks, updatingTaskId, onEditTask, onDeleteTask }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: id,
  })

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
              {tasks.length}
            </span>
            <button className="p-1 text-gray-400 hover:text-gray-600 rounded">
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Tasks */}
      <div 
        ref={setNodeRef}
        className="flex-1 p-4 space-y-3 overflow-y-auto min-h-[200px]"
        style={{ outline: isOver ? '2px dashed #3b82f6' : 'none' }}
      >
        <SortableContext items={tasks.map(task => task._id)} strategy={verticalListSortingStrategy}>
          {tasks.length ? (
            tasks.map((task) => (
              <SortableTaskCard 
                key={task._id} 
                task={task} 
                updatingTaskId={updatingTaskId}
                onEditTask={onEditTask}
                onDeleteTask={onDeleteTask}
              />
            ))
          ) : (
            <div className="text-center py-8">
              <div className="text-4xl mb-2">{icon}</div>
              <p className="text-gray-400 text-sm">No tasks yet</p>
              <p className="text-gray-300 text-xs mt-1">{description}</p>
            </div>
          )}
        </SortableContext>
        
        {/* Invisible drop zone for empty columns */}
        {tasks.length === 0 && (
          <div className="h-20 w-full" style={{ pointerEvents: 'none' }}></div>
        )}
      </div>
    </div>
  )
}

export default function TasksPage() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState<any[]>([])
  const [tasksByStatus, setTasksByStatus] = useState<Record<string, any[]>>({})
  const [projectId, setProjectId] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null)
  const [activeTask, setActiveTask] = useState<any>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingTask, setEditingTask] = useState<any>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  useEffect(() => {
    fetchTasks()
  }, [projectId, searchQuery])

  const fetchTasks = async () => {
    setLoading(true)
    setError(null)
    try {
      const params: any = {}
      if (projectId) params.projectId = projectId
      if (searchQuery) params.q = searchQuery
      const { data } = await api.get('/tasks', { params })
      const tasksData = data.tasks || []
      setTasks(tasksData)

      // Group tasks by status
      const grouped: Record<string, any[]> = {}
      TASK_STATUS_COLUMNS.forEach(col => {
        grouped[col.id] = []
      })
      
      tasksData.forEach((task: any) => {
        const status = task.status || 'Not Started'
        if (grouped[status]) {
          grouped[status].push(task)
        } else {
          grouped['Not Started'].push(task)
        }
      })
      
      setTasksByStatus(grouped)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    console.log('Drag started:', active.id)
    setActiveTask(active.data.current)
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    console.log('=== DRAG END DEBUG ===')
    console.log('Active (dragged) ID:', active.id)
    console.log('Over (drop target) ID:', over?.id)
    console.log('Over data:', over?.data?.current)
    
    if (!over) {
      console.log('No drop target - drag cancelled')
      setActiveTask(null)
      return
    }

    const taskId = active.id as string
    let newStatus = over.id as string
    
    // Check if we're dropping on a column or on another task
    const validStatuses = TASK_STATUS_COLUMNS.map(col => col.id)
    console.log('Valid statuses:', validStatuses)
    console.log('Drop target ID:', newStatus)
    console.log('Is valid status?', validStatuses.includes(newStatus))
    
    // If we're not dropping on a valid status column, find the column that contains the target
    if (!validStatuses.includes(newStatus)) {
      console.log('Not dropping on column, finding column for task:', newStatus)
      // Find which column contains the target task
      for (const [status, tasks] of Object.entries(tasksByStatus)) {
        if (tasks.some(t => t._id === newStatus)) {
          newStatus = status
          console.log('Found column:', status)
          break
        }
      }
    }
    
    // Validate that we have a valid status
    if (!validStatuses.includes(newStatus)) {
      console.log('Invalid drop target:', newStatus)
      setActiveTask(null)
      return
    }
    
    console.log('Final new status:', newStatus)
    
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
      console.log('Updating task status:', { taskId, newStatus })
      const response = await api.patch(`/tasks/${taskId}/status`, { status: newStatus })
      console.log('Task status updated successfully:', response.data)
      
      // Show success message
      alert(`Task "${task.title}" moved from ${currentStatus} to ${newStatus}`)
    } catch (err: any) {
      console.error('Failed to update task status:', err)
      console.error('Error details:', {
        message: err?.message,
        response: err?.response?.data,
        status: err?.response?.status
      })
      
      let errorMessage = 'Failed to update task status. Please try again.'
      if (err?.response?.data?.message) {
        errorMessage = err.response.data.message
      } else if (err?.message) {
        errorMessage = err.message
      }
      
      alert(`Error: ${errorMessage}`)
      // Revert on error by refetching data
      fetchTasks()
    } finally {
      setUpdatingTaskId(null)
      setActiveTask(null)
    }
  }

  const handleCreateTask = async (task: any) => {
    try {
      const { data } = await api.post('/tasks', task)
      setTasks(prev => [...prev, data.task])
      setShowCreateModal(false)
      fetchTasks() // Refresh to update the grouped view
    } catch (err) {
      console.error('Failed to create task:', err)
    }
  }

  const handleEditTask = (task: any) => {
    setEditingTask(task)
    setShowEditModal(true)
  }

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm('Are you sure you want to delete this task? This action cannot be undone.')) {
      return
    }

    try {
      await api.delete(`/tasks/${taskId}`)
      setTasks(prev => prev.filter(t => t._id !== taskId))
      fetchTasks() // Refresh to update the grouped view
      alert('Task deleted successfully')
    } catch (err) {
      console.error('Failed to delete task:', err)
      alert('Failed to delete task. Please try again.')
    }
  }

  const handleUpdateTask = async (updatedTask: any) => {
    try {
      await api.put(`/tasks/${editingTask._id}`, updatedTask)
      setShowEditModal(false)
      setEditingTask(null)
      fetchTasks() // Refresh to update the grouped view
      alert('Task updated successfully')
    } catch (err) {
      console.error('Failed to update task:', err)
      alert('Failed to update task. Please try again.')
    }
  }

  const filteredTasks = useMemo(() => {
    const f = searchQuery.trim().toLowerCase()
    if (!f) return tasksByStatus
    
    const filtered: Record<string, any[]> = {}
    Object.keys(tasksByStatus).forEach(status => {
      filtered[status] = tasksByStatus[status].filter(task => 
        task.title.toLowerCase().includes(f) || 
        (task.description && task.description.toLowerCase().includes(f))
      )
    })
    return filtered
  }, [tasksByStatus, searchQuery])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Loading Tasks Board</h3>
          <p className="text-gray-600">Please wait while we fetch your tasks...</p>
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
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Tasks</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchTasks}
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
                <h1 className="text-xl font-bold text-gray-900">My Tasks</h1>
                <p className="text-sm text-gray-500">Drag and drop tasks between columns</p>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search tasks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64"
                />
              </div>
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <select
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
                >
                  <option value="">All Projects</option>
                  {/* TODO: Add project options */}
                </select>
              </div>
              <button
                onClick={fetchTasks}
                className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </button>
              {(user?.role === 'Admin' || user?.role === 'ProjectManager') && (
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Task
                </button>
              )}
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
            {TASK_STATUS_COLUMNS.map(({ id, title, color, icon, description }) => (
              <DroppableColumn
                key={id}
                id={id}
                title={title}
                color={color}
                icon={icon}
                description={description}
                tasks={filteredTasks[id] || []}
                updatingTaskId={updatingTaskId}
                onEditTask={handleEditTask}
                onDeleteTask={handleDeleteTask}
              />
            ))}
          </div>
          
          <DragOverlay>
            {activeTask ? (
              <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-lg rotate-2 opacity-90">
                <h3 className="font-medium text-gray-900 text-sm">{activeTask.title}</h3>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Create Task Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Create New Task</h2>
            <form onSubmit={(e) => {
              e.preventDefault()
              const formData = new FormData(e.currentTarget)
              handleCreateTask({
                title: formData.get('title') as string,
                description: formData.get('description') as string,
                priority: formData.get('priority') as any,
                dueDate: formData.get('dueDate') as string,
                status: 'Not Started'
              })
            }}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <input
                    type="text"
                    name="title"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    name="description"
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                  <select
                    name="priority"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    name="dueDate"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Task Modal */}
      {showEditModal && editingTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Edit Task</h2>
            <form onSubmit={(e) => {
              e.preventDefault()
              const formData = new FormData(e.currentTarget)
              handleUpdateTask({
                title: formData.get('title') as string,
                description: formData.get('description') as string,
                priority: formData.get('priority') as any,
                dueDate: formData.get('dueDate') as string,
                status: formData.get('status') as string,
                progress: parseInt(formData.get('progress') as string) || 0
              })
            }}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <input
                    type="text"
                    name="title"
                    defaultValue={editingTask.title}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    name="description"
                    defaultValue={editingTask.description}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                  <select
                    name="priority"
                    defaultValue={editingTask.priority || 'Medium'}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    name="status"
                    defaultValue={editingTask.status || 'Not Started'}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="Not Started">Not Started</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Blocked">Blocked</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Progress (%)</label>
                  <input
                    type="number"
                    name="progress"
                    min="0"
                    max="100"
                    defaultValue={editingTask.progress || 0}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    name="dueDate"
                    defaultValue={editingTask.dueDate ? new Date(editingTask.dueDate).toISOString().split('T')[0] : ''}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false)
                    setEditingTask(null)
                  }}
                  className="px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Update Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}