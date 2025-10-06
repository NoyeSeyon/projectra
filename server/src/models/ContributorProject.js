import mongoose from 'mongoose'

const contributorProjectSchema = new mongoose.Schema({
  contributor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: true
  },
  role: {
    type: String,
    enum: ['Team Leader', 'Team Member'],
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
    enum: ['active', 'inactive', 'suspended', 'completed'],
    default: 'active'
  },
  permissions: {
    canCreateSubtasks: {
      type: Boolean,
      default: false
    },
    canAssignTasks: {
      type: Boolean,
      default: false
    },
    canViewAllTasks: {
      type: Boolean,
      default: false
    },
    canManageTeam: {
      type: Boolean,
      default: false
    },
    canViewAnalytics: {
      type: Boolean,
      default: false
    }
  },
  workload: {
    currentTasks: {
      type: Number,
      default: 0,
      min: 0
    },
    maxTasks: {
      type: Number,
      default: 10,
      min: 1
    },
    availability: {
      type: String,
      enum: ['Available', 'Busy', 'Overloaded', 'Unavailable'],
      default: 'Available'
    }
  },
  performance: {
    tasksCompleted: {
      type: Number,
      default: 0,
      min: 0
    },
    averageCompletionTime: {
      type: Number, // in hours
      default: 0,
      min: 0
    },
    qualityScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    lastUpdated: {
      type: Date,
      default: Date.now
    }
  },
  notifications: {
    emailNotifications: {
      type: Boolean,
      default: true
    },
    slackNotifications: {
      type: Boolean,
      default: true
    },
    deadlineReminders: {
      type: Boolean,
      default: true
    },
    taskAssignments: {
      type: Boolean,
      default: true
    },
    projectUpdates: {
      type: Boolean,
      default: true
    }
  },
  metadata: {
    notes: {
      type: String,
      trim: true,
      maxlength: 500
    },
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
  },
  removedAt: {
    type: Date
  },
  removedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  removalReason: {
    type: String,
    trim: true,
    maxlength: 200
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})

// Indexes for better performance
contributorProjectSchema.index({ contributor: 1, project: 1 }, { unique: true })
contributorProjectSchema.index({ project: 1, status: 1 })
contributorProjectSchema.index({ contributor: 1, status: 1 })
contributorProjectSchema.index({ team: 1, role: 1 })
contributorProjectSchema.index({ assignedAt: -1 })
contributorProjectSchema.index({ lastActive: -1 })

// Virtual for checking if contributor is active
contributorProjectSchema.virtual('isActive').get(function() {
  return this.status === 'active'
})

// Virtual for checking if contributor is Team Leader
contributorProjectSchema.virtual('isTeamLeader').get(function() {
  return this.role === 'Team Leader'
})

// Virtual for checking if contributor is Team Member
contributorProjectSchema.virtual('isTeamMember').get(function() {
  return this.role === 'Team Member'
})

// Virtual for workload percentage
contributorProjectSchema.virtual('workloadPercentage').get(function() {
  if (this.workload.maxTasks === 0) return 0
  return Math.round((this.workload.currentTasks / this.workload.maxTasks) * 100)
})

// Virtual for checking if contributor is overloaded
contributorProjectSchema.virtual('isOverloaded').get(function() {
  return this.workload.currentTasks >= this.workload.maxTasks
})

// Virtual for time since assignment
contributorProjectSchema.virtual('timeSinceAssignment').get(function() {
  const now = new Date()
  const diff = now - this.assignedAt
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  
  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`
  return 'Just now'
})

// Virtual for time since last active
contributorProjectSchema.virtual('timeSinceLastActive').get(function() {
  const now = new Date()
  const diff = now - this.lastActive
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  
  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`
  return 'Just now'
})

// Pre-save middleware
contributorProjectSchema.pre('save', function(next) {
  // Update permissions based on role
  if (this.role === 'Team Leader') {
    this.permissions.canCreateSubtasks = true
    this.permissions.canAssignTasks = true
    this.permissions.canViewAllTasks = true
    this.permissions.canManageTeam = true
    this.permissions.canViewAnalytics = true
  } else if (this.role === 'Team Member') {
    this.permissions.canCreateSubtasks = false
    this.permissions.canAssignTasks = false
    this.permissions.canViewAllTasks = false
    this.permissions.canManageTeam = false
    this.permissions.canViewAnalytics = false
  }
  
  // Update workload availability based on current tasks
  if (this.workload.currentTasks >= this.workload.maxTasks) {
    this.workload.availability = 'Overloaded'
  } else if (this.workload.currentTasks >= this.workload.maxTasks * 0.8) {
    this.workload.availability = 'Busy'
  } else if (this.workload.currentTasks === 0) {
    this.workload.availability = 'Available'
  }
  
  // Update last active timestamp
  this.lastActive = new Date()
  
  next()
})

// Pre-update middleware
contributorProjectSchema.pre(['updateOne', 'findOneAndUpdate'], function(next) {
  // Update last active timestamp on any update
  this.set({ lastActive: new Date() })
  next()
})

// Static method to get contributors by project
contributorProjectSchema.statics.getByProject = function(projectId, status = 'active') {
  return this.find({ project: projectId, status })
    .populate('contributor', 'firstName lastName email jobRole')
    .populate('assignedBy', 'firstName lastName')
    .populate('team', 'name')
    .sort({ role: -1, assignedAt: -1 })
}

// Static method to get projects by contributor
contributorProjectSchema.statics.getByContributor = function(contributorId, status = 'active') {
  return this.find({ contributor: contributorId, status })
    .populate('project', 'name description status')
    .populate('team', 'name')
    .populate('assignedBy', 'firstName lastName')
    .sort({ assignedAt: -1 })
}

// Static method to get Team Leaders by project
contributorProjectSchema.statics.getTeamLeadersByProject = function(projectId) {
  return this.find({ 
    project: projectId, 
    role: 'Team Leader', 
    status: 'active' 
  })
    .populate('contributor', 'firstName lastName email')
    .populate('team', 'name')
}

// Static method to get Team Members by project
contributorProjectSchema.statics.getTeamMembersByProject = function(projectId) {
  return this.find({ 
    project: projectId, 
    role: 'Team Member', 
    status: 'active' 
  })
    .populate('contributor', 'firstName lastName email jobRole')
    .populate('team', 'name')
}

// Static method to check if user is contributor in project
contributorProjectSchema.statics.isContributor = function(contributorId, projectId) {
  return this.findOne({ 
    contributor: contributorId, 
    project: projectId, 
    status: 'active' 
  })
}

// Static method to get contributor role in project
contributorProjectSchema.statics.getContributorRole = function(contributorId, projectId) {
  return this.findOne({ 
    contributor: contributorId, 
    project: projectId, 
    status: 'active' 
  }).select('role permissions')
}

// Static method to update workload
contributorProjectSchema.statics.updateWorkload = function(contributorId, projectId, taskCount) {
  return this.findOneAndUpdate(
    { contributor: contributorId, project: projectId, status: 'active' },
    { 
      'workload.currentTasks': taskCount,
      lastActive: new Date()
    },
    { new: true }
  )
}

// Static method to get overloaded contributors
contributorProjectSchema.statics.getOverloadedContributors = function(projectId = null) {
  const query = { 
    'workload.currentTasks': { $gte: { $expr: '$workload.maxTasks' } },
    status: 'active'
  }
  
  if (projectId) {
    query.project = projectId
  }
  
  return this.find(query)
    .populate('contributor', 'firstName lastName email')
    .populate('project', 'name')
    .populate('team', 'name')
}

// Instance method to check if contributor can perform action
contributorProjectSchema.methods.canPerformAction = function(action) {
  const actionPermissions = {
    'create_subtask': this.permissions.canCreateSubtasks,
    'assign_task': this.permissions.canAssignTasks,
    'view_all_tasks': this.permissions.canViewAllTasks,
    'manage_team': this.permissions.canManageTeam,
    'view_analytics': this.permissions.canViewAnalytics
  }
  
  return actionPermissions[action] || false
}

// Instance method to update performance metrics
contributorProjectSchema.methods.updatePerformance = function(completedTasks, completionTime, qualityScore) {
  this.performance.tasksCompleted += completedTasks || 0
  
  if (completionTime) {
    // Calculate running average
    const currentAvg = this.performance.averageCompletionTime
    const totalTasks = this.performance.tasksCompleted
    this.performance.averageCompletionTime = 
      ((currentAvg * (totalTasks - 1)) + completionTime) / totalTasks
  }
  
  if (qualityScore) {
    // Calculate running average quality score
    const currentScore = this.performance.qualityScore
    const totalTasks = this.performance.tasksCompleted
    this.performance.qualityScore = 
      Math.round(((currentScore * (totalTasks - 1)) + qualityScore) / totalTasks)
  }
  
  this.performance.lastUpdated = new Date()
  return this.save()
}

// Instance method to remove contributor from project
contributorProjectSchema.methods.removeFromProject = function(removedBy, reason) {
  this.status = 'inactive'
  this.removedAt = new Date()
  this.removedBy = removedBy
  this.removalReason = reason
  return this.save()
}

// Instance method to reactivate contributor
contributorProjectSchema.methods.reactivate = function() {
  this.status = 'active'
  this.removedAt = undefined
  this.removedBy = undefined
  this.removalReason = undefined
  return this.save()
}

const ContributorProject = mongoose.model('ContributorProject', contributorProjectSchema)

export default ContributorProject
