import React, { useState, useEffect } from 'react'
import { useAuth } from '../../state/AuthContext'
import { 
  Clock, 
  Calendar,
  Play,
  Pause,
  Square,
  Plus,
  Edit,
  Trash2,
  BarChart3,
  TrendingUp
} from 'lucide-react'

interface TimeEntry {
  id: string
  project: string
  task: string
  description: string
  startTime: string
  endTime?: string
  duration: number // in minutes
  date: string
  status: 'running' | 'stopped'
}

interface Project {
  id: string
  name: string
  color: string
}

export default function ContributorTimesheet() {
  const { user } = useAuth()
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [currentEntry, setCurrentEntry] = useState<TimeEntry | null>(null)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [showAddForm, setShowAddForm] = useState(false)
  const [newEntry, setNewEntry] = useState({
    project: '',
    task: '',
    description: '',
    startTime: '',
    endTime: ''
  })

  // Mock data - replace with actual API calls
  useEffect(() => {
    const mockProjects: Project[] = [
      { id: '1', name: 'E-commerce Platform', color: '#3b82f6' },
      { id: '2', name: 'Mobile App Development', color: '#10b981' },
      { id: '3', name: 'Data Analytics Dashboard', color: '#8b5cf6' }
    ]
    setProjects(mockProjects)

    const mockEntries: TimeEntry[] = [
      {
        id: '1',
        project: 'E-commerce Platform',
        task: 'Implement user authentication',
        description: 'Working on login functionality',
        startTime: '09:00',
        endTime: '12:00',
        duration: 180,
        date: '2024-01-15',
        status: 'stopped'
      },
      {
        id: '2',
        project: 'Mobile App Development',
        task: 'Design mobile UI components',
        description: 'Creating reusable components',
        startTime: '13:00',
        endTime: '17:00',
        duration: 240,
        date: '2024-01-15',
        status: 'stopped'
      },
      {
        id: '3',
        project: 'E-commerce Platform',
        task: 'Database setup',
        description: 'Setting up database schema',
        startTime: '09:30',
        endTime: undefined,
        duration: 0,
        date: '2024-01-16',
        status: 'running'
      }
    ]
    setTimeEntries(mockEntries)
    
    // Find current running entry
    const runningEntry = mockEntries.find(entry => entry.status === 'running')
    if (runningEntry) {
      setCurrentEntry(runningEntry)
    }
  }, [])

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hours}h ${mins}m`
  }

  const calculateTotalHours = (entries: TimeEntry[]) => {
    return entries.reduce((total, entry) => total + entry.duration, 0)
  }

  const startTimer = (entry: TimeEntry) => {
    const now = new Date()
    const startTime = now.toTimeString().slice(0, 5)
    
    const updatedEntry = {
      ...entry,
      startTime,
      endTime: undefined,
      status: 'running' as const
    }
    
    setCurrentEntry(updatedEntry)
    setTimeEntries(prev => 
      prev.map(e => e.id === entry.id ? updatedEntry : e)
    )
  }

  const stopTimer = (entry: TimeEntry) => {
    const now = new Date()
    const endTime = now.toTimeString().slice(0, 5)
    
    // Calculate duration
    const start = new Date(`2000-01-01T${entry.startTime}:00`)
    const end = new Date(`2000-01-01T${endTime}:00`)
    const duration = Math.floor((end.getTime() - start.getTime()) / (1000 * 60))
    
    const updatedEntry = {
      ...entry,
      endTime,
      duration,
      status: 'stopped' as const
    }
    
    setCurrentEntry(null)
    setTimeEntries(prev => 
      prev.map(e => e.id === entry.id ? updatedEntry : e)
    )
  }

  const addTimeEntry = () => {
    if (!newEntry.project || !newEntry.task || !newEntry.startTime || !newEntry.endTime) {
      alert('Please fill in all required fields')
      return
    }

    // Calculate duration
    const start = new Date(`2000-01-01T${newEntry.startTime}:00`)
    const end = new Date(`2000-01-01T${newEntry.endTime}:00`)
    const duration = Math.floor((end.getTime() - start.getTime()) / (1000 * 60))

    const entry: TimeEntry = {
      id: Date.now().toString(),
      project: newEntry.project,
      task: newEntry.task,
      description: newEntry.description,
      startTime: newEntry.startTime,
      endTime: newEntry.endTime,
      duration,
      date: selectedDate,
      status: 'stopped'
    }

    setTimeEntries(prev => [...prev, entry])
    setNewEntry({ project: '', task: '', description: '', startTime: '', endTime: '' })
    setShowAddForm(false)
  }

  const deleteEntry = (id: string) => {
    setTimeEntries(prev => prev.filter(entry => entry.id !== id))
  }

  const filteredEntries = timeEntries.filter(entry => entry.date === selectedDate)
  const totalHours = calculateTotalHours(filteredEntries)

  return (
    <div className="contributor-timesheet">
      <div className="contributor-timesheet-header">
        <div className="contributor-page-title">
          <h1>Timesheet</h1>
          <p>Track your work hours and manage time entries</p>
        </div>
        
        <div className="contributor-timesheet-actions">
          <button 
            className="contributor-btn contributor-btn-primary"
            onClick={() => setShowAddForm(true)}
          >
            <Plus className="w-4 h-4" />
            Add Entry
          </button>
        </div>
      </div>

      {/* Current Timer */}
      {currentEntry && (
        <div className="contributor-current-timer">
          <div className="contributor-timer-info">
            <h3>Currently Working On</h3>
            <p>{currentEntry.project} - {currentEntry.task}</p>
            <span className="contributor-timer-duration">
              Started at {currentEntry.startTime}
            </span>
          </div>
          <button 
            className="contributor-btn contributor-btn-danger"
            onClick={() => stopTimer(currentEntry)}
          >
            <Square className="w-4 h-4" />
            Stop Timer
          </button>
        </div>
      )}

      {/* Date Selector and Stats */}
      <div className="contributor-timesheet-controls">
        <div className="contributor-date-selector">
          <Calendar className="w-5 h-5" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="contributor-date-input"
          />
        </div>

        <div className="contributor-timesheet-stats">
          <div className="contributor-stat-item">
            <Clock className="w-5 h-5" />
            <span>Total Hours: {formatDuration(totalHours)}</span>
          </div>
          <div className="contributor-stat-item">
            <BarChart3 className="w-5 h-5" />
            <span>Entries: {filteredEntries.length}</span>
          </div>
        </div>
      </div>

      {/* Time Entries List */}
      <div className="contributor-time-entries">
        {filteredEntries.map(entry => (
          <div key={entry.id} className="contributor-time-entry">
            <div className="contributor-entry-info">
              <div className="contributor-entry-header">
                <h4 className="contributor-entry-task">{entry.task}</h4>
                <span className="contributor-entry-project">{entry.project}</span>
              </div>
              <p className="contributor-entry-description">{entry.description}</p>
              <div className="contributor-entry-times">
                <span>{entry.startTime} - {entry.endTime || 'Running'}</span>
                <span className="contributor-entry-duration">
                  {formatDuration(entry.duration)}
                </span>
              </div>
            </div>

            <div className="contributor-entry-actions">
              {entry.status === 'stopped' ? (
                <button 
                  className="contributor-btn contributor-btn-secondary"
                  onClick={() => startTimer(entry)}
                >
                  <Play className="w-4 h-4" />
                </button>
              ) : (
                <button 
                  className="contributor-btn contributor-btn-danger"
                  onClick={() => stopTimer(entry)}
                >
                  <Square className="w-4 h-4" />
                </button>
              )}
              
              <button className="contributor-btn contributor-btn-secondary">
                <Edit className="w-4 h-4" />
              </button>
              
              <button 
                className="contributor-btn contributor-btn-danger"
                onClick={() => deleteEntry(entry.id)}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredEntries.length === 0 && (
        <div className="contributor-empty-state">
          <Clock className="w-12 h-12" />
          <h3>No time entries for this date</h3>
          <p>Start tracking your work hours by adding a new entry</p>
        </div>
      )}

      {/* Add Entry Modal */}
      {showAddForm && (
        <div className="contributor-modal-overlay">
          <div className="contributor-modal">
            <div className="contributor-modal-header">
              <h3>Add Time Entry</h3>
              <button 
                className="contributor-modal-close"
                onClick={() => setShowAddForm(false)}
              >
                ×
              </button>
            </div>

            <div className="contributor-modal-content">
              <div className="contributor-form-group">
                <label>Project</label>
                <select
                  value={newEntry.project}
                  onChange={(e) => setNewEntry(prev => ({ ...prev, project: e.target.value }))}
                  className="contributor-form-input"
                >
                  <option value="">Select Project</option>
                  {projects.map(project => (
                    <option key={project.id} value={project.name}>{project.name}</option>
                  ))}
                </select>
              </div>

              <div className="contributor-form-group">
                <label>Task</label>
                <input
                  type="text"
                  value={newEntry.task}
                  onChange={(e) => setNewEntry(prev => ({ ...prev, task: e.target.value }))}
                  className="contributor-form-input"
                  placeholder="Enter task name"
                />
              </div>

              <div className="contributor-form-group">
                <label>Description</label>
                <textarea
                  value={newEntry.description}
                  onChange={(e) => setNewEntry(prev => ({ ...prev, description: e.target.value }))}
                  className="contributor-form-input"
                  placeholder="Enter task description"
                  rows={3}
                />
              </div>

              <div className="contributor-form-row">
                <div className="contributor-form-group">
                  <label>Start Time</label>
                  <input
                    type="time"
                    value={newEntry.startTime}
                    onChange={(e) => setNewEntry(prev => ({ ...prev, startTime: e.target.value }))}
                    className="contributor-form-input"
                  />
                </div>

                <div className="contributor-form-group">
                  <label>End Time</label>
                  <input
                    type="time"
                    value={newEntry.endTime}
                    onChange={(e) => setNewEntry(prev => ({ ...prev, endTime: e.target.value }))}
                    className="contributor-form-input"
                  />
                </div>
              </div>
            </div>

            <div className="contributor-modal-footer">
              <button 
                className="contributor-btn contributor-btn-secondary"
                onClick={() => setShowAddForm(false)}
              >
                Cancel
              </button>
              <button 
                className="contributor-btn contributor-btn-primary"
                onClick={addTimeEntry}
              >
                Add Entry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
