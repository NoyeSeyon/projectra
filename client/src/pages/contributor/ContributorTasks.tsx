import React, { useState, useEffect } from 'react'
import { useAuth } from '../../state/AuthContext'
import { 
  CheckSquare, 
  Clock,
  Calendar,
  AlertCircle,
  Plus,
  Search,
  Filter,
  MoreVertical,
  FolderOpen,
  User
} from 'lucide-react'

interface Task {
  id: string
  title: string
  description: string
  project: string
  projectId: string
  status: 'To Do' | 'In Progress' | 'Review' | 'Done'
  priority: 'Low' | 'Medium' | 'High' | 'Urgent'
  assignee: string
  dueDate: string
  createdAt: string
  estimatedHours: number
  actualHours: number
  tags: string[]
}

export default function ContributorTasks() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<'All' | 'To Do' | 'In Progress' | 'Review' | 'Done'>('All')
  const [filterProject, setFilterProject] = useState<string>('All')
  const [filterPriority, setFilterPriority] = useState<'All' | 'Low' | 'Medium' | 'High' | 'Urgent'>('All')

  // Mock data - replace with actual API calls
  useEffect(() => {
    const mockTasks: Task[] = [
      {
        id: '1',
        title: 'Implement user authentication',
        description: 'Create login and registration functionality',
        project: 'E-commerce Platform',
        projectId: '1',
        status: 'In Progress',
        priority: 'High',
        assignee: user?.name || 'You',
        dueDate: '2024-01-15',
        createdAt: '2024-01-01',
        estimatedHours: 8,
        actualHours: 5,
        tags: ['Frontend', 'Authentication']
      },
      {
        id: '2',
        title: 'Design mobile UI components',
        description: 'Create reusable UI components for mobile app',
        project: 'Mobile App Development',
        projectId: '2',
        status: 'To Do',
        priority: 'Medium',
        assignee: user?.name || 'You',
        dueDate: '2024-01-18',
        createdAt: '2024-01-05',
        estimatedHours: 12,
        actualHours: 0,
        tags: ['UI/UX', 'Mobile']
      },
      {
        id: '3',
        title: 'Create analytics reports',
        description: 'Build dashboard for data visualization',
        project: 'Data Analytics Dashboard',
        projectId: '3',
        status: 'Done',
        priority: 'Low',
        assignee: user?.name || 'You',
        dueDate: '2024-01-12',
        createdAt: '2023-12-20',
        estimatedHours: 6,
        actualHours: 6,
        tags: ['Analytics', 'Dashboard']
      },
      {
        id: '4',
        title: 'Setup database schema',
        description: 'Design and implement database structure',
        project: 'E-commerce Platform',
        projectId: '1',
        status: 'Review',
        priority: 'Urgent',
        assignee: user?.name || 'You',
        dueDate: '2024-01-10',
        createdAt: '2023-12-28',
        estimatedHours: 10,
        actualHours: 8,
        tags: ['Backend', 'Database']
      }
    ]
    setTasks(mockTasks)
  }, [user])

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         task.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         task.project.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'All' || task.status === filterStatus
    const matchesProject = filterProject === 'All' || task.projectId === filterProject
    const matchesPriority = filterPriority === 'All' || task.priority === filterPriority
    
    return matchesSearch && matchesStatus && matchesProject && matchesPriority
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'To Do': return 'status-to-do'
      case 'In Progress': return 'status-in-progress'
      case 'Review': return 'status-review'
      case 'Done': return 'status-done'
      default: return 'status-to-do'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Low': return 'priority-low'
      case 'Medium': return 'priority-medium'
      case 'High': return 'priority-high'
      case 'Urgent': return 'priority-urgent'
      default: return 'priority-medium'
    }
  }

  const isOverdue = (dueDate: string, status: string) => {
    if (status === 'Done') return false
    return new Date(dueDate) < new Date()
  }

  const getUniqueProjects = () => {
    const projects = tasks.map(task => ({ id: task.projectId, name: task.project }))
    return projects.filter((project, index, self) => 
      index === self.findIndex(p => p.id === project.id)
    )
  }

  return (
    <div className="contributor-tasks">
      <div className="contributor-tasks-header">
        <div className="contributor-page-title">
          <h1>My Tasks</h1>
          <p>Manage all your tasks across projects with Trello-like interface</p>
        </div>
        
        <div className="contributor-tasks-actions">
          <button className="contributor-btn contributor-btn-primary">
            <Plus className="w-4 h-4" />
            New Task
          </button>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="contributor-tasks-filters">
        <div className="contributor-search-box">
          <Search className="contributor-search-icon" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="contributor-search-input"
          />
        </div>

        <div className="contributor-filter-group">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="contributor-filter-select"
          >
            <option value="All">All Status</option>
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Review">Review</option>
            <option value="Done">Done</option>
          </select>

          <select
            value={filterProject}
            onChange={(e) => setFilterProject(e.target.value)}
            className="contributor-filter-select"
          >
            <option value="All">All Projects</option>
            {getUniqueProjects().map(project => (
              <option key={project.id} value={project.id}>{project.name}</option>
            ))}
          </select>

          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value as any)}
            className="contributor-filter-select"
          >
            <option value="All">All Priority</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Urgent">Urgent</option>
          </select>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="contributor-kanban-board">
        {['To Do', 'In Progress', 'Review', 'Done'].map(status => {
          const statusTasks = filteredTasks.filter(task => task.status === status)
          
          return (
            <div key={status} className="contributor-kanban-column">
              <div className="contributor-kanban-header">
                <h3 className="contributor-kanban-title">{status}</h3>
                <span className="contributor-kanban-count">{statusTasks.length}</span>
              </div>
              
              <div className="contributor-kanban-content">
                {statusTasks.map(task => (
                  <div key={task.id} className="contributor-task-card">
                    <div className="contributor-task-card-header">
                      <div className="contributor-task-priority">
                        <span className={`contributor-priority-badge ${getPriorityColor(task.priority)}`}>
                          {task.priority}
                        </span>
                      </div>
                      <button className="contributor-task-menu">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="contributor-task-content">
                      <h4 className="contributor-task-title">{task.title}</h4>
                      <p className="contributor-task-description">{task.description}</p>
                    </div>

                    <div className="contributor-task-meta">
                      <div className="contributor-task-project">
                        <FolderOpen className="w-4 h-4" />
                        <span>{task.project}</span>
                      </div>
                      
                      <div className="contributor-task-assignee">
                        <User className="w-4 h-4" />
                        <span>{task.assignee}</span>
                      </div>
                    </div>

                    <div className="contributor-task-dates">
                      <div className={`contributor-task-due ${isOverdue(task.dueDate, task.status) ? 'overdue' : ''}`}>
                        <Calendar className="w-4 h-4" />
                        <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                        {isOverdue(task.dueDate, task.status) && (
                          <AlertCircle className="w-4 h-4" />
                        )}
                      </div>
                    </div>

                    <div className="contributor-task-hours">
                      <Clock className="w-4 h-4" />
                      <span>{task.actualHours}/{task.estimatedHours}h</span>
                    </div>

                    <div className="contributor-task-tags">
                      {task.tags.map(tag => (
                        <span key={tag} className="contributor-task-tag">{tag}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {filteredTasks.length === 0 && (
        <div className="contributor-empty-state">
          <CheckSquare className="w-12 h-12" />
          <h3>No tasks found</h3>
          <p>No tasks match your current filters</p>
        </div>
      )}
    </div>
  )
}
