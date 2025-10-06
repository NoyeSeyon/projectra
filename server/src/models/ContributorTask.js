import mongoose from 'mongoose'

const contributorTaskSchema = new mongoose.Schema({
  contributor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  task: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
    required: true
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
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
  status: {
    type: String,
    enum: ['assigned', 'in-progress', 'completed', 'overdue', 'cancelled'],
    default: 'assigned'
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Urgent'],
    default: 'Medium'
  },
  dueDate: {
    type: Date,
    required: true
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
  timeEntries: [{
    startTime: {
      type: Date,
      required: true
    },
    endTime: {
      type: Date,
      required: true
    },
    duration: {
      type: Number, // in minutes
      required: true
    },
    description: {
      type: String,
      trim: true,
      maxlength: 200
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  progress: {
    percentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    lastUpdated: {
      type: Date,
      default: Date.now
    },
    milestones: [{
      title: {
        type: String,
        required: true,
        trim: true
      },
      description: {
        type: String,
        trim: true
      },
      completed: {
        type: Boolean,
        default: false
      },
      completedAt: {
        type: Date
      }
    }]
  },
  notes: [{
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    isPrivate: {
      type: Boolean,
      default: false
    }
  }],
  attachments: [{
    filename: {
      type: String,
      required: true
    },
    originalName: {
      type: String,
      required: true
    },
    url: {
      type: String,
      required: true
    },
    size: {
      type: Number,
      required: true
    },
    mimeType: {
      type: String,
      required: true
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  completion: {
    completedAt: {
      type: Date
    },
    completedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    qualityScore: {
      type: Number,
      min: 0,
      max: 100
    },
    feedback: {
      type: String,
      trim: true,
      maxlength: 500
    }
  },
  notifications: {
    deadlineReminderSent: {
      type: Boolean,
      default: false
    },
    overdueNotificationSent: {
      type: Boolean,
      default: false
    },
    lastReminderSent: {
      type: Date
    }
  },
  metadata: {
    tags: [{
      type: String,
      trim: true,
      maxlength: 50
    }],
    customFields: {
      type: Map,
      of: mongoose.Schema.Types.Mixed
    }
  },
  lastActive: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})

// Indexes for better performance
contributorTaskSchema.index({ contributor: 1, task: 1 }, { unique: true })
contributorTaskSchema.index({ contributor: 1, project: 1 })
contributorTaskSchema.index({ task: 1 })
contributorTaskSchema.index({ project: 1, status: 1 })
contributorTaskSchema.index({ dueDate: 1 })
contributorTaskSchema.index({ status: 1 })
contributorTaskSchema.index({ assignedAt: -1 })
contributorTaskSchema.index({ lastActive: -1 })

// Virtual for checking if task is overdue
contributorTaskSchema.virtual('isOverdue').get(function() {
  if (this.status === 'completed' || this.status === 'cancelled') return false
  return this.dueDate && new Date(this.dueDate) < new Date()
})

// Virtual for days until due
contributorTaskSchema.virtual('daysUntilDue').get(function() {
  if (!this.dueDate) return null
  const now = new Date()
  const due = new Date(this.dueDate)
  const diffTime = due - now
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
})

// Virtual for total time spent
contributorTaskSchema.virtual('totalTimeSpent').get(function() {
  return this.timeEntries.reduce((total, entry) => total + entry.duration, 0)
})

// Virtual for time spent in hours
contributorTaskSchema.virtual('timeSpentHours').get(function() {
  return Math.round((this.totalTimeSpent / 60) * 100) / 100
})

// Virtual for efficiency (actual vs estimated)
contributorTaskSchema.virtual('efficiency').get(function() {
  if (this.estimatedHours === 0) return null
  return Math.round((this.actualHours / this.estimatedHours) * 100)
})

// Virtual for checking if task is completed
contributorTaskSchema.virtual('isCompleted').get(function() {
  return this.status === 'completed'
})

// Virtual for checking if task is in progress
contributorTaskSchema.virtual('isInProgress').get(function() {
  return this.status === 'in-progress'
})

// Virtual for time since assignment
contributorTaskSchema.virtual('timeSinceAssignment').get(function() {
  const now = new Date()
  const diff = now - this.assignedAt
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  
  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`
  return 'Just now'
})

// Pre-save middleware
contributorTaskSchema.pre('save', function(next) {
  // Update status based on completion
  if (this.completion.completedAt && this.status !== 'completed') {
    this.status = 'completed'
  }
  
  // Update actual hours from time entries
  this.actualHours = this.timeSpentHours
  
  // Update progress based on milestones
  if (this.progress.milestones.length > 0) {
    const completedMilestones = this.progress.milestones.filter(m => m.completed).length
    this.progress.percentage = Math.round((completedMilestones / this.progress.milestones.length) * 100)
  }
  
  // Update last active timestamp
  this.lastActive = new Date()
  
  next()
})

// Pre-update middleware
contributorTaskSchema.pre(['updateOne', 'findOneAndUpdate'], function(next) {
  // Update last active timestamp on any update
  this.set({ lastActive: new Date() })
  next()
})

// Static method to get tasks by contributor
contributorTaskSchema.statics.getByContributor = function(contributorId, filters = {}) {
  const query = { contributor: contributorId }
  
  if (filters.status) query.status = filters.status
  if (filters.project) query.project = filters.project
  if (filters.overdue) query.dueDate = { $lt: new Date() }
  
  return this.find(query)
    .populate('task', 'title description')
    .populate('project', 'name')
    .populate('assignedBy', 'firstName lastName')
    .sort({ dueDate: 1, priority: -1 })
}

// Static method to get overdue tasks
contributorTaskSchema.statics.getOverdueTasks = function(contributorId = null) {
  const query = {
    dueDate: { $lt: new Date() },
    status: { $nin: ['completed', 'cancelled'] }
  }
  
  if (contributorId) {
    query.contributor = contributorId
  }
  
  return this.find(query)
    .populate('contributor', 'firstName lastName email')
    .populate('task', 'title description')
    .populate('project', 'name')
    .sort({ dueDate: 1 })
}

// Static method to get tasks by project
contributorTaskSchema.statics.getByProject = function(projectId, contributorId = null) {
  const query = { project: projectId }
  
  if (contributorId) {
    query.contributor = contributorId
  }
  
  return this.find(query)
    .populate('contributor', 'firstName lastName')
    .populate('task', 'title description')
    .populate('assignedBy', 'firstName lastName')
    .sort({ assignedAt: -1 })
}

// Static method to get upcoming deadlines
contributorTaskSchema.statics.getUpcomingDeadlines = function(contributorId, days = 7) {
  const futureDate = new Date()
  futureDate.setDate(futureDate.getDate() + days)
  
  return this.find({
    contributor: contributorId,
    dueDate: { 
      $gte: new Date(), 
      $lte: futureDate 
    },
    status: { $nin: ['completed', 'cancelled'] }
  })
    .populate('task', 'title description')
    .populate('project', 'name')
    .sort({ dueDate: 1 })
}

// Static method to update task status
contributorTaskSchema.statics.updateTaskStatus = function(taskId, contributorId, status, additionalData = {}) {
  return this.findOneAndUpdate(
    { task: taskId, contributor: contributorId },
    { 
      status,
      lastActive: new Date(),
      ...additionalData
    },
    { new: true }
  )
}

// Instance method to add time entry
contributorTaskSchema.methods.addTimeEntry = function(startTime, endTime, description) {
  const duration = Math.round((endTime - startTime) / (1000 * 60)) // in minutes
  
  this.timeEntries.push({
    startTime,
    endTime,
    duration,
    description
  })
  
  return this.save()
}

// Instance method to add milestone
contributorTaskSchema.methods.addMilestone = function(title, description) {
  this.progress.milestones.push({
    title,
    description,
    completed: false
  })
  
  return this.save()
}

// Instance method to complete milestone
contributorTaskSchema.methods.completeMilestone = function(milestoneIndex) {
  if (this.progress.milestones[milestoneIndex]) {
    this.progress.milestones[milestoneIndex].completed = true
    this.progress.milestones[milestoneIndex].completedAt = new Date()
  }
  
  return this.save()
}

// Instance method to add note
contributorTaskSchema.methods.addNote = function(content, author, isPrivate = false) {
  this.notes.push({
    content,
    author,
    isPrivate
  })
  
  return this.save()
}

// Instance method to complete task
contributorTaskSchema.methods.completeTask = function(completedBy, qualityScore, feedback) {
  this.status = 'completed'
  this.completion.completedAt = new Date()
  this.completion.completedBy = completedBy
  this.completion.qualityScore = qualityScore
  this.completion.feedback = feedback
  
  return this.save()
}

// Instance method to mark as overdue
contributorTaskSchema.methods.markAsOverdue = function() {
  if (this.isOverdue && this.status !== 'completed') {
    this.status = 'overdue'
    this.notifications.overdueNotificationSent = true
  }
  
  return this.save()
}

const ContributorTask = mongoose.model('ContributorTask', contributorTaskSchema)

export default ContributorTask
