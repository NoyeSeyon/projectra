import mongoose from 'mongoose'

const contributorActivitySchema = new mongoose.Schema({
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
  activityType: {
    type: String,
    enum: [
      'task_assigned',
      'task_started',
      'task_completed',
      'task_overdue',
      'subtask_created',
      'subtask_assigned',
      'time_logged',
      'milestone_completed',
      'note_added',
      'attachment_uploaded',
      'status_changed',
      'role_changed',
      'project_joined',
      'project_left',
      'permission_granted',
      'permission_revoked'
    ],
    required: true
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500
  },
  targetEntity: {
    type: {
      type: String,
      enum: ['task', 'subtask', 'project', 'team_member', 'milestone', 'note', 'attachment'],
      required: true
    },
    id: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    name: {
      type: String,
      trim: true
    }
  },
  metadata: {
    oldValue: mongoose.Schema.Types.Mixed,
    newValue: mongoose.Schema.Types.Mixed,
    additionalData: {
      type: Map,
      of: mongoose.Schema.Types.Mixed
    }
  },
  ipAddress: {
    type: String,
    trim: true
  },
  userAgent: {
    type: String,
    trim: true
  },
  sessionId: {
    type: String,
    trim: true
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'low'
  },
  category: {
    type: String,
    enum: ['task_management', 'project_management', 'team_management', 'system', 'security'],
    default: 'task_management'
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: 50
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})

// Indexes for better performance
contributorActivitySchema.index({ contributor: 1, createdAt: -1 })
contributorActivitySchema.index({ project: 1, createdAt: -1 })
contributorActivitySchema.index({ activityType: 1 })
contributorActivitySchema.index({ 'targetEntity.type': 1, 'targetEntity.id': 1 })
contributorActivitySchema.index({ severity: 1 })
contributorActivitySchema.index({ category: 1 })
contributorActivitySchema.index({ createdAt: -1 })

// Virtual for time since activity
contributorActivitySchema.virtual('timeAgo').get(function() {
  const now = new Date()
  const diff = now - this.createdAt
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  
  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`
  return 'Just now'
})

// Virtual for activity icon
contributorActivitySchema.virtual('icon').get(function() {
  const iconMap = {
    'task_assigned': '📋',
    'task_started': '🚀',
    'task_completed': '✅',
    'task_overdue': '⚠️',
    'subtask_created': '🎯',
    'subtask_assigned': '📌',
    'time_logged': '⏱️',
    'milestone_completed': '🏆',
    'note_added': '📝',
    'attachment_uploaded': '📎',
    'status_changed': '🔄',
    'role_changed': '👤',
    'project_joined': '➕',
    'project_left': '➖',
    'permission_granted': '🔓',
    'permission_revoked': '🔒'
  }
  
  return iconMap[this.activityType] || '📄'
})

// Virtual for activity color
contributorActivitySchema.virtual('color').get(function() {
  const colorMap = {
    'task_assigned': '#2196F3',
    'task_started': '#FF9800',
    'task_completed': '#4CAF50',
    'task_overdue': '#F44336',
    'subtask_created': '#9C27B0',
    'subtask_assigned': '#3F51B5',
    'time_logged': '#607D8B',
    'milestone_completed': '#FFC107',
    'note_added': '#795548',
    'attachment_uploaded': '#009688',
    'status_changed': '#673AB7',
    'role_changed': '#E91E63',
    'project_joined': '#8BC34A',
    'project_left': '#FF5722',
    'permission_granted': '#4CAF50',
    'permission_revoked': '#F44336'
  }
  
  return colorMap[this.activityType] || '#757575'
})

// Static method to log activity
contributorActivitySchema.statics.logActivity = function(data) {
  const {
    contributor,
    project,
    activityType,
    description,
    targetEntity,
    metadata = {},
    ipAddress,
    userAgent,
    sessionId,
    severity = 'low',
    category = 'task_management',
    isPublic = true,
    tags = []
  } = data
  
  return this.create({
    contributor,
    project,
    activityType,
    description,
    targetEntity,
    metadata,
    ipAddress,
    userAgent,
    sessionId,
    severity,
    category,
    isPublic,
    tags
  })
}

// Static method to get activities by contributor
contributorActivitySchema.statics.getByContributor = function(contributorId, filters = {}) {
  const query = { contributor: contributorId }
  
  if (filters.project) query.project = filters.project
  if (filters.activityType) query.activityType = filters.activityType
  if (filters.category) query.category = filters.category
  if (filters.severity) query.severity = filters.severity
  if (filters.isPublic !== undefined) query.isPublic = filters.isPublic
  
  const limit = filters.limit || 50
  const offset = filters.offset || 0
  
  return this.find(query)
    .populate('contributor', 'firstName lastName')
    .populate('project', 'name')
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(offset)
}

// Static method to get activities by project
contributorActivitySchema.statics.getByProject = function(projectId, filters = {}) {
  const query = { project: projectId }
  
  if (filters.contributor) query.contributor = filters.contributor
  if (filters.activityType) query.activityType = filters.activityType
  if (filters.category) query.category = filters.category
  if (filters.severity) query.severity = filters.severity
  if (filters.isPublic !== undefined) query.isPublic = filters.isPublic
  
  const limit = filters.limit || 50
  const offset = filters.offset || 0
  
  return this.find(query)
    .populate('contributor', 'firstName lastName')
    .populate('project', 'name')
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(offset)
}

// Static method to get recent activities
contributorActivitySchema.statics.getRecent = function(projectId = null, limit = 20) {
  const query = { isPublic: true }
  
  if (projectId) {
    query.project = projectId
  }
  
  return this.find(query)
    .populate('contributor', 'firstName lastName')
    .populate('project', 'name')
    .sort({ createdAt: -1 })
    .limit(limit)
}

// Static method to get activity statistics
contributorActivitySchema.statics.getStatistics = function(contributorId, projectId = null, days = 30) {
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)
  
  const query = { 
    contributor: contributorId,
    createdAt: { $gte: startDate }
  }
  
  if (projectId) {
    query.project = projectId
  }
  
  return this.aggregate([
    { $match: query },
    {
      $group: {
        _id: '$activityType',
        count: { $sum: 1 },
        lastActivity: { $max: '$createdAt' }
      }
    },
    {
      $group: {
        _id: null,
        totalActivities: { $sum: '$count' },
        activityTypes: {
          $push: {
            type: '$_id',
            count: '$count',
            lastActivity: '$lastActivity'
          }
        }
      }
    }
  ])
}

// Static method to get activity timeline
contributorActivitySchema.statics.getTimeline = function(contributorId, projectId = null, days = 7) {
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)
  
  const query = { 
    contributor: contributorId,
    createdAt: { $gte: startDate }
  }
  
  if (projectId) {
    query.project = projectId
  }
  
  return this.find(query)
    .populate('contributor', 'firstName lastName')
    .populate('project', 'name')
    .sort({ createdAt: -1 })
}

// Instance method to add tag
contributorActivitySchema.methods.addTag = function(tag) {
  if (!this.tags.includes(tag)) {
    this.tags.push(tag)
  }
  return this.save()
}

// Instance method to remove tag
contributorActivitySchema.methods.removeTag = function(tag) {
  this.tags = this.tags.filter(t => t !== tag)
  return this.save()
}

// Instance method to update metadata
contributorActivitySchema.methods.updateMetadata = function(key, value) {
  this.metadata.additionalData.set(key, value)
  return this.save()
}

const ContributorActivity = mongoose.model('ContributorActivity', contributorActivitySchema)

export default ContributorActivity
