import React, { useState, useEffect } from 'react'
import { projectManagerService } from '../../../services/projectManagerService'
import { 
  Plus, 
  Calendar, 
  Clock, 
  Target, 
  User, 
  AlertCircle, 
  CheckCircle2, 
  X, 
  Eye,
  Save,
  Users,
  Crown,
  Zap,
  Timer,
  Weight,
  FileText,
  Tag,
  ArrowRight,
  CalendarDays,
  Hourglass
} from 'lucide-react'

interface Props {
  projectId: string
  teamLeaders: any[]
  onClose: () => void
  onSuccess: () => void
}

const CreateMainTaskModal: React.FC<Props> = ({ projectId, teamLeaders, onClose, onSuccess }) => {
  console.log('CreateMainTaskModal - projectId:', projectId)
  console.log('CreateMainTaskModal - teamLeaders:', teamLeaders)
  
  const [taskName, setTaskName] = useState('')
  const [taskDescription, setTaskDescription] = useState('')
  const [assigneeId, setAssigneeId] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [estimatedHours, setEstimatedHours] = useState<number | ''>('')
  const [taskWeightage, setTaskWeightage] = useState<number>(5)
  const [requiredSkills, setRequiredSkills] = useState<string>('')
  const [saving, setSaving] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Enhanced time duration fields
  const [startDate, setStartDate] = useState('')
  const [durationDays, setDurationDays] = useState<number | ''>('')
  const [durationHours, setDurationHours] = useState<number | ''>('')

  // Priority definitions with colors and icons
  const priorityOptions = [
    { 
      value: 'Low', 
      label: 'Low Priority', 
      color: 'text-green-600 bg-green-50 border-green-200',
      icon: CheckCircle2,
      description: 'Can be completed later'
    },
    { 
      value: 'Medium', 
      label: 'Medium Priority', 
      color: 'text-yellow-600 bg-yellow-50 border-yellow-200',
      icon: AlertCircle,
      description: 'Normal priority task'
    },
    { 
      value: 'High', 
      label: 'High Priority', 
      color: 'text-red-600 bg-red-50 border-red-200',
      icon: Zap,
      description: 'Urgent and important'
    }
  ]

  // Weight definitions
  const weightOptions = [
    { value: 1, label: 'Very Light', description: 'Quick tasks, minimal effort' },
    { value: 3, label: 'Light', description: 'Simple tasks, low complexity' },
    { value: 5, label: 'Medium', description: 'Standard tasks, moderate effort' },
    { value: 7, label: 'Heavy', description: 'Complex tasks, significant effort' },
    { value: 10, label: 'Critical', description: 'Major tasks, maximum effort' }
  ]

  useEffect(() => {
    // Calculate end date when start date and duration change
    if (startDate && durationDays) {
      const start = new Date(startDate)
      const end = new Date(start)
      end.setDate(start.getDate() + Number(durationDays))
      setDueDate(end.toISOString().split('T')[0])
    }
  }, [startDate, durationDays])

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!taskName.trim()) {
      newErrors.taskName = 'Task name is required'
    } else if (taskName.trim().length < 3) {
      newErrors.taskName = 'Task name must be at least 3 characters'
    }

    if (!assigneeId) {
      newErrors.assigneeId = 'Please select a team leader'
    }

    if (!dueDate) {
      newErrors.dueDate = 'Due date is required'
    }

    if (!startDate) {
      newErrors.startDate = 'Start date is required'
    }

    if (!durationDays || Number(durationDays) <= 0) {
      newErrors.durationDays = 'Duration must be at least 1 day'
    }

    if (taskWeightage < 1 || taskWeightage > 10) {
      newErrors.taskWeightage = 'Task weight must be between 1 and 10'
    }

    // Validate that assigneeId exists in teamLeaders
    if (assigneeId && !teamLeaders.find(tl => tl._id === assigneeId)) {
      newErrors.assigneeId = 'Selected team leader is not valid'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setSaving(true)
    try {
      const taskData = {
        taskName: taskName.trim(),
        taskDescription: taskDescription.trim(),
        assigneeId,
        dueDate,
        priority,
        status: 'Not Started', // Use correct status from Task model
        estimatedHours: estimatedHours ? Number(estimatedHours) : undefined,
        taskWeightage,
        requiredSkills: requiredSkills
          ? requiredSkills.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
        startDate: startDate || undefined, // Add startDate if available
        // Note: Backend doesn't support these fields yet, so we'll store them in description or skip them
        // durationDays: durationDays ? Number(durationDays) : undefined,
        // durationHours: durationHours ? Number(durationHours) : undefined,
      }
      
      console.log('Creating task with data:', taskData)
      console.log('Project ID:', projectId)
      console.log('Team Leaders available:', teamLeaders)
      
      const result = await projectManagerService.createMainTask(projectId, taskData)
      console.log('Task created successfully:', result)
      
      // Show success message
      alert('Task created successfully! It will appear in the Planning column.')
      onSuccess()
    } catch (error: any) {
      console.error('Failed to create main task:', error)
      
      // Show more specific error message
      let errorMessage = 'Failed to create main task. Please try again.'
      if (error?.response?.data?.message) {
        errorMessage = error.response.data.message
      } else if (error?.message) {
        errorMessage = error.message
      }
      
      alert(`Error: ${errorMessage}`)
    } finally {
      setSaving(false)
    }
  }

  const getSelectedPriority = () => {
    return priorityOptions.find(p => p.value === priority) || priorityOptions[1]
  }

  const getSelectedWeight = () => {
    return weightOptions.find(w => w.value === taskWeightage) || weightOptions[2]
  }

  const getSelectedTeamLeader = () => {
    return teamLeaders.find(tl => tl._id === assigneeId)
  }

  const calculateTotalHours = () => {
    const days = Number(durationDays) || 0
    const hours = Number(durationHours) || 0
    return (days * 8) + hours // Assuming 8 hours per day
  }

  const previewContent = (
    <div className="space-y-6">
      {/* Preview Header */}
      <div className="text-center">
        <div className="mx-auto h-12 w-12 bg-gradient-to-r from-green-500 to-blue-600 rounded-full flex items-center justify-center mb-3">
          <Eye className="h-6 w-6 text-white" />
        </div>
        <h2 className="text-xl font-semibold text-gray-900">Task Preview</h2>
        <p className="text-sm text-gray-600 mt-1">Review your task details before creating</p>
      </div>

      {/* Task Card Preview */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{taskName || 'Task Name'}</h3>
            {taskDescription && (
              <p className="text-gray-600 text-sm mb-3">{taskDescription}</p>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getSelectedPriority().color}`}>
              {getSelectedPriority().label}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
              Weight: {taskWeightage}/10
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Crown className="h-4 w-4 text-purple-600" />
              <span className="text-gray-600">Team Leader:</span>
              <span className="font-medium text-gray-900">
                {getSelectedTeamLeader()?.firstName} {getSelectedTeamLeader()?.lastName}
              </span>
            </div>
            
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-blue-600" />
              <span className="text-gray-600">Start Date:</span>
              <span className="font-medium text-gray-900">
                {startDate ? new Date(startDate).toLocaleDateString() : 'Not set'}
              </span>
            </div>
            
            <div className="flex items-center space-x-2">
              <CalendarDays className="h-4 w-4 text-green-600" />
              <span className="text-gray-600">Due Date:</span>
              <span className="font-medium text-gray-900">
                {dueDate ? new Date(dueDate).toLocaleDateString() : 'Not set'}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Timer className="h-4 w-4 text-orange-600" />
              <span className="text-gray-600">Duration:</span>
              <span className="font-medium text-gray-900">
                {durationDays ? `${durationDays} days` : 'Not set'}
                {durationHours && ` ${durationHours}h`}
              </span>
            </div>
            
            <div className="flex items-center space-x-2">
              <Hourglass className="h-4 w-4 text-indigo-600" />
              <span className="text-gray-600">Total Hours:</span>
              <span className="font-medium text-gray-900">
                {calculateTotalHours()} hours
              </span>
            </div>
            
            <div className="flex items-center space-x-2">
              <Weight className="h-4 w-4 text-gray-600" />
              <span className="text-gray-600">Task Weight:</span>
              <span className="font-medium text-gray-900">
                {getSelectedWeight().label} ({taskWeightage}/10)
              </span>
            </div>
          </div>
        </div>

        {requiredSkills && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center space-x-2 mb-2">
              <Tag className="h-4 w-4 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">Required Skills:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {requiredSkills.split(',').map((skill, index) => (
                <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded-md text-xs">
                  {skill.trim()}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end space-x-3">
        <button
          onClick={() => setShowPreview(false)}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-blue-500"
        >
          Back to Edit
        </button>
        <button
          onClick={handleSubmit}
          disabled={saving}
          className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 focus:ring-2 focus:ring-green-500 disabled:opacity-50"
        >
          {saving ? 'Creating Task...' : 'Create Task'}
        </button>
      </div>
    </div>
  )

  const formContent = (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="mx-auto h-12 w-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-3">
          <Plus className="h-6 w-6 text-white" />
        </div>
        <h2 className="text-xl font-semibold text-gray-900">Create Main Task</h2>
        <p className="text-sm text-gray-600 mt-1">Assign main component tasks to team leaders only</p>
      </div>

      {/* Task Information */}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Task Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
              errors.taskName ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="Enter task name"
          />
          {errors.taskName && <p className="text-red-500 text-xs mt-1">{errors.taskName}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Task Description</label>
          <textarea
            value={taskDescription}
            onChange={(e) => setTaskDescription(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            rows={3}
            placeholder="Describe the task details..."
          />
        </div>
      </div>

      {/* Assignment Section */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center space-x-2 mb-3">
          <Crown className="h-5 w-5 text-blue-600" />
          <h3 className="font-medium text-blue-900">Team Leader Assignment</h3>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Assign to Team Leader <span className="text-red-500">*</span>
          </label>
          <select
            value={assigneeId}
            onChange={(e) => setAssigneeId(e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
              errors.assigneeId ? 'border-red-300' : 'border-gray-300'
            }`}
          >
            <option value="">Select a team leader</option>
            {teamLeaders.map((leader: any) => (
              <option key={leader._id} value={leader._id}>
                {leader.firstName} {leader.lastName} - {leader.role || 'Team Leader'}
              </option>
            ))}
          </select>
          {errors.assigneeId && <p className="text-red-500 text-xs mt-1">{errors.assigneeId}</p>}
        </div>
      </div>

      {/* Time Duration Section */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center space-x-2 mb-3">
          <Timer className="h-5 w-5 text-green-600" />
          <h3 className="font-medium text-green-900">Time Duration</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Start Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                errors.startDate ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.startDate && <p className="text-red-500 text-xs mt-1">{errors.startDate}</p>}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Duration (Days) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="1"
              value={durationDays}
              onChange={(e) => setDurationDays(e.target.value ? Number(e.target.value) : '')}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                errors.durationDays ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="5"
            />
            {errors.durationDays && <p className="text-red-500 text-xs mt-1">{errors.durationDays}</p>}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Additional Hours</label>
            <input
              type="number"
              min="0"
              value={durationHours}
              onChange={(e) => setDurationHours(e.target.value ? Number(e.target.value) : '')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              placeholder="0"
            />
          </div>
        </div>
        
        {dueDate && (
          <div className="mt-3 p-3 bg-white rounded-lg border border-green-200">
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium text-gray-700">Calculated Due Date:</span>
              <span className="text-sm font-semibold text-green-700">
                {new Date(dueDate).toLocaleDateString()}
              </span>
            </div>
            <div className="flex items-center space-x-2 mt-1">
              <Hourglass className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium text-gray-700">Total Hours:</span>
              <span className="text-sm font-semibold text-blue-700">
                {calculateTotalHours()} hours
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Priority and Weight Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Priority Level</label>
          <div className="space-y-2">
            {priorityOptions.map(option => (
              <label key={option.value} className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="priority"
                  value={option.value}
                  checked={priority === option.value}
                  onChange={(e) => setPriority(e.target.value)}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <div className="flex items-center space-x-2">
                  <option.icon className="h-4 w-4" />
                  <span className="font-medium">{option.label}</span>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Task Weight</label>
          <div className="space-y-2">
            {weightOptions.map(option => (
              <label key={option.value} className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="weight"
                  value={option.value}
                  checked={taskWeightage === option.value}
                  onChange={(e) => setTaskWeightage(Number(e.target.value))}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{option.label}</span>
                    <span className="text-sm text-gray-500">{option.value}/10</span>
                  </div>
                  <p className="text-xs text-gray-500">{option.description}</p>
                </div>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Additional Information */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Required Skills</label>
        <input
          type="text"
          value={requiredSkills}
          onChange={(e) => setRequiredSkills(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="React, Node.js, MongoDB (comma separated)"
        />
        <p className="text-xs text-gray-500 mt-1">Separate multiple skills with commas</p>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-blue-500"
        >
          Cancel
        </button>
        
        <button
          onClick={() => setShowPreview(true)}
          disabled={!taskName || !assigneeId || !startDate || !durationDays}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        >
          <Eye className="h-4 w-4 inline mr-1" />
          Preview Task
        </button>
      </div>
    </div>
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-4xl bg-white rounded-xl shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h3 className="text-lg font-semibold text-gray-900">Create Main Task</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6">
          {showPreview ? previewContent : formContent}
        </div>
      </div>
    </div>
  )
}

export default CreateMainTaskModal