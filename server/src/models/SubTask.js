import mongoose from 'mongoose'

const subTaskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    trim: true,
    maxlength: 1000
  },
  mainTaskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
    required: true
  },
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  assignee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedAt: {
    type: Date,
    default: Date.now
  },
  dueDate: {
    type: Date,
    required: true
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Urgent'],
    default: 'Medium'
  },
  status: {
    type: String,
    enum: ['To Do', 'In Progress', 'Review', 'Done'],
    default: 'To Do'
  },
  estimatedHours: {
    type: Number,
    default: 0,
    min: 0
  },
  actualHours: {
    type: Number,
    default: 0,
    min: 0
  },
  completedAt: {
    type: Date
  },
  completedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  notes: {
    type: String,
    trim: true,
    maxlength: 500
  },
  tags: [{
    type: String,
    trim: true
  }],
  attachments: [{
    filename: String,
    url: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})

// Indexes for better performance
subTaskSchema.index({ mainTaskId: 1 })
subTaskSchema.index({ projectId: 1 })
subTaskSchema.index({ assignee: 1 })
subTaskSchema.index({ status: 1 })
subTaskSchema.index({ dueDate: 1 })
subTaskSchema.index({ createdAt: -1 })

// Virtual for checking if task is overdue
subTaskSchema.virtual('isOverdue').get(function() {
  if (this.status === 'Done') return false
  return this.dueDate && new Date(this.dueDate) < new Date()
})

// Virtual for days until due
subTaskSchema.virtual('daysUntilDue').get(function() {
  if (!this.dueDate) return null
  const now = new Date()
  const due = new Date(this.dueDate)
  const diffTime = due - now
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
})

// Virtual for progress percentage
subTaskSchema.virtual('progress').get(function() {
  if (this.estimatedHours === 0) return 0
  return Math.min(Math.round((this.actualHours / this.estimatedHours) * 100), 100)
})

// Pre-save middleware
subTaskSchema.pre('save', function(next) {
  // Auto-complete if status is Done and not already completed
  if (this.status === 'Done' && !this.completedAt) {
    this.completedAt = new Date()
  }
  
  // Clear completion data if status changes from Done
  if (this.status !== 'Done' && this.completedAt) {
    this.completedAt = undefined
    this.completedBy = undefined
  }
  
  next()
})

// Static method to get subtasks by main task
subTaskSchema.statics.getByMainTask = function(mainTaskId) {
  return this.find({ mainTaskId }).populate('assignee', 'firstName lastName')
}

// Static method to get subtasks by project
subTaskSchema.statics.getByProject = function(projectId) {
  return this.find({ projectId }).populate('assignee', 'firstName lastName')
}

// Instance method to check if user can modify
subTaskSchema.methods.canModify = function(userId, userRole) {
  // Team Leaders can modify any subtask in their project
  if (userRole === 'Team Leader') return true
  
  // Team Members can only modify their own subtasks
  return this.assignee.toString() === userId.toString()
}

// Instance method to check if user can view
subTaskSchema.methods.canView = function(userId, userRole) {
  // Team Leaders can view all subtasks in their project
  if (userRole === 'Team Leader') return true
  
  // Team Members can only view their own subtasks
  return this.assignee.toString() === userId.toString()
}

const SubTask = mongoose.model('SubTask', subTaskSchema)

export default SubTask
