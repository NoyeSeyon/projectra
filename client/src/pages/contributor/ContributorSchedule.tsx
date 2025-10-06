import React, { useState, useEffect } from 'react'
import { useAuth } from '../../state/AuthContext'
import { 
  Calendar, 
  Clock,
  AlertCircle,
  CheckCircle,
  Plus,
  Filter,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'

interface ScheduleItem {
  id: string
  title: string
  type: 'task' | 'meeting' | 'deadline' | 'milestone'
  project: string
  startTime: string
  endTime?: string
  date: string
  priority: 'Low' | 'Medium' | 'High' | 'Urgent'
  status: 'upcoming' | 'in-progress' | 'completed' | 'overdue'
  description?: string
}

export default function ContributorSchedule() {
  const { user } = useAuth()
  const [scheduleItems, setScheduleItems] = useState<ScheduleItem[]>([])
  const [currentDate, setCurrentDate] = useState(new Date())
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week')
  const [filterType, setFilterType] = useState<'All' | 'task' | 'meeting' | 'deadline' | 'milestone'>('All')

  // Mock data - replace with actual API calls
  useEffect(() => {
    const mockScheduleItems: ScheduleItem[] = [
      {
        id: '1',
        title: 'Complete user authentication',
        type: 'task',
        project: 'E-commerce Platform',
        startTime: '09:00',
        endTime: '12:00',
        date: '2024-01-15',
        priority: 'High',
        status: 'completed'
      },
      {
        id: '2',
        title: 'Team standup meeting',
        type: 'meeting',
        project: 'E-commerce Platform',
        startTime: '10:00',
        endTime: '10:30',
        date: '2024-01-16',
        priority: 'Medium',
        status: 'upcoming'
      },
      {
        id: '3',
        title: 'Mobile UI components deadline',
        type: 'deadline',
        project: 'Mobile App Development',
        startTime: '17:00',
        date: '2024-01-18',
        priority: 'Urgent',
        status: 'upcoming'
      },
      {
        id: '4',
        title: 'Database schema review',
        type: 'milestone',
        project: 'E-commerce Platform',
        startTime: '14:00',
        endTime: '16:00',
        date: '2024-01-17',
        priority: 'High',
        status: 'in-progress'
      },
      {
        id: '5',
        title: 'Analytics dashboard presentation',
        type: 'meeting',
        project: 'Data Analytics Dashboard',
        startTime: '11:00',
        endTime: '12:00',
        date: '2024-01-19',
        priority: 'Medium',
        status: 'upcoming'
      }
    ]
    setScheduleItems(mockScheduleItems)
  }, [])

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'task': return '📋'
      case 'meeting': return '👥'
      case 'deadline': return '⏰'
      case 'milestone': return '🎯'
      default: return '📅'
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'task': return 'type-task'
      case 'meeting': return 'type-meeting'
      case 'deadline': return 'type-deadline'
      case 'milestone': return 'type-milestone'
      default: return 'type-default'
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming': return 'status-upcoming'
      case 'in-progress': return 'status-in-progress'
      case 'completed': return 'status-completed'
      case 'overdue': return 'status-overdue'
      default: return 'status-upcoming'
    }
  }

  const isOverdue = (date: string, status: string) => {
    if (status === 'completed') return false
    return new Date(date) < new Date()
  }

  const getWeekDates = (date: Date) => {
    const startOfWeek = new Date(date)
    startOfWeek.setDate(date.getDate() - date.getDay())
    
    const weekDates = []
    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek)
      day.setDate(startOfWeek.getDate() + i)
      weekDates.push(day)
    }
    return weekDates
  }

  const getMonthDates = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    
    const monthDates = []
    for (let i = 1; i <= lastDay.getDate(); i++) {
      monthDates.push(new Date(year, month, i))
    }
    return monthDates
  }

  const getItemsForDate = (date: Date) => {
    const dateString = date.toISOString().split('T')[0]
    return scheduleItems.filter(item => item.date === dateString)
  }

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate)
    newDate.setDate(currentDate.getDate() + (direction === 'next' ? 7 : -7))
    setCurrentDate(newDate)
  }

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate)
    newDate.setMonth(currentDate.getMonth() + (direction === 'next' ? 1 : -1))
    setCurrentDate(newDate)
  }

  const filteredItems = scheduleItems.filter(item => 
    filterType === 'All' || item.type === filterType
  )

  const upcomingItems = filteredItems.filter(item => 
    item.status === 'upcoming' || item.status === 'in-progress'
  ).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

  const overdueItems = filteredItems.filter(item => 
    isOverdue(item.date, item.status)
  )

  return (
    <div className="contributor-schedule">
      <div className="contributor-schedule-header">
        <div className="contributor-page-title">
          <h1>Schedule</h1>
          <p>View your upcoming deadlines and manage your calendar</p>
        </div>
        
        <div className="contributor-schedule-actions">
          <button className="contributor-btn contributor-btn-primary">
            <Plus className="w-4 h-4" />
            Add Event
          </button>
        </div>
      </div>

      {/* Alerts */}
      {overdueItems.length > 0 && (
        <div className="contributor-schedule-alerts">
          <div className="contributor-alert alert-danger">
            <AlertCircle className="w-5 h-5" />
            <span>{overdueItems.length} item(s) overdue</span>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="contributor-schedule-controls">
        <div className="contributor-view-controls">
          <button 
            className={`contributor-view-btn ${viewMode === 'week' ? 'active' : ''}`}
            onClick={() => setViewMode('week')}
          >
            Week View
          </button>
          <button 
            className={`contributor-view-btn ${viewMode === 'month' ? 'active' : ''}`}
            onClick={() => setViewMode('month')}
          >
            Month View
          </button>
        </div>

        <div className="contributor-navigation">
          <button 
            className="contributor-nav-btn"
            onClick={() => viewMode === 'week' ? navigateWeek('prev') : navigateMonth('prev')}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          
          <h3 className="contributor-current-period">
            {viewMode === 'week' 
              ? `Week of ${currentDate.toLocaleDateString()}`
              : currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
            }
          </h3>
          
          <button 
            className="contributor-nav-btn"
            onClick={() => viewMode === 'week' ? navigateWeek('next') : navigateMonth('next')}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="contributor-filter-controls">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as any)}
            className="contributor-filter-select"
          >
            <option value="All">All Types</option>
            <option value="task">Tasks</option>
            <option value="meeting">Meetings</option>
            <option value="deadline">Deadlines</option>
            <option value="milestone">Milestones</option>
          </select>
        </div>
      </div>

      {/* Calendar View */}
      <div className="contributor-calendar">
        {viewMode === 'week' ? (
          <div className="contributor-week-view">
            <div className="contributor-week-header">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="contributor-week-day-header">
                  {day}
                </div>
              ))}
            </div>
            
            <div className="contributor-week-grid">
              {getWeekDates(currentDate).map((date, index) => {
                const dayItems = getItemsForDate(date)
                const isToday = date.toDateString() === new Date().toDateString()
                
                return (
                  <div key={index} className={`contributor-week-day ${isToday ? 'today' : ''}`}>
                    <div className="contributor-day-number">
                      {date.getDate()}
                    </div>
                    
                    <div className="contributor-day-items">
                      {dayItems.map(item => (
                        <div 
                          key={item.id} 
                          className={`contributor-schedule-item ${getTypeColor(item.type)} ${getStatusColor(item.status)}`}
                        >
                          <div className="contributor-item-header">
                            <span className="contributor-item-icon">{getTypeIcon(item.type)}</span>
                            <span className={`contributor-item-priority ${getPriorityColor(item.priority)}`}>
                              {item.priority}
                            </span>
                          </div>
                          <div className="contributor-item-content">
                            <h4 className="contributor-item-title">{item.title}</h4>
                            <p className="contributor-item-project">{item.project}</p>
                            <p className="contributor-item-time">{item.startTime}{item.endTime ? ` - ${item.endTime}` : ''}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="contributor-month-view">
            <div className="contributor-month-grid">
              {getMonthDates(currentDate).map((date, index) => {
                const dayItems = getItemsForDate(date)
                const isToday = date.toDateString() === new Date().toDateString()
                
                return (
                  <div key={index} className={`contributor-month-day ${isToday ? 'today' : ''}`}>
                    <div className="contributor-day-number">
                      {date.getDate()}
                    </div>
                    
                    <div className="contributor-day-items">
                      {dayItems.slice(0, 3).map(item => (
                        <div 
                          key={item.id} 
                          className={`contributor-schedule-item-small ${getTypeColor(item.type)}`}
                          title={item.title}
                        >
                          <span className="contributor-item-icon-small">{getTypeIcon(item.type)}</span>
                          <span className="contributor-item-title-small">{item.title}</span>
                        </div>
                      ))}
                      {dayItems.length > 3 && (
                        <div className="contributor-more-items">
                          +{dayItems.length - 3} more
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Upcoming Items List */}
      <div className="contributor-upcoming-items">
        <h2>Upcoming Items</h2>
        <div className="contributor-items-list">
          {upcomingItems.slice(0, 5).map(item => (
            <div key={item.id} className="contributor-upcoming-item">
              <div className="contributor-item-icon-large">
                {getTypeIcon(item.type)}
              </div>
              
              <div className="contributor-item-details">
                <h4 className="contributor-item-title">{item.title}</h4>
                <p className="contributor-item-project">{item.project}</p>
                <div className="contributor-item-meta">
                  <span className="contributor-item-date">
                    {new Date(item.date).toLocaleDateString()}
                  </span>
                  <span className="contributor-item-time">{item.startTime}</span>
                  <span className={`contributor-item-priority ${getPriorityColor(item.priority)}`}>
                    {item.priority}
                  </span>
                </div>
              </div>

              <div className="contributor-item-status">
                <span className={`contributor-status-badge ${getStatusColor(item.status)}`}>
                  {item.status === 'in-progress' ? 'In Progress' : 'Upcoming'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
