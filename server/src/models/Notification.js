import mongoose from 'mongoose'

const notificationSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: [
      'task_assigned',
      'task_completed',
      'task_started',
      'subtask_created',
      'role_changed',
      'project_updated',
      'deadline_reminder',
      'team_member_added',
      'team_member_removed',
      'general'
    ]
  },
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  title: {
    type: String,
    required: true,
    maxlength: 200
  },
  message: {
    type: String,
    required: true,
    maxlength: 1000
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  read: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  category: {
    type: String,
    enum: ['task', 'project', 'team', 'system', 'general'],
    default: 'general'
  },
  expiresAt: {
    type: Date
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})

// Indexes for better performance
notificationSchema.index({ recipient: 1, createdAt: -1 })
notificationSchema.index({ recipient: 1, read: 1 })
notificationSchema.index({ type: 1 })
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

// Virtual for checking if notification is expired
notificationSchema.virtual('isExpired').get(function() {
  if (!this.expiresAt) return false
  return new Date() > this.expiresAt
})

// Virtual for time since creation
notificationSchema.virtual('timeAgo').get(function() {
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

// Pre-save middleware
notificationSchema.pre('save', function(next) {
  // Set expiration date based on type
  if (!this.expiresAt) {
    const expirationDays = {
      'deadline_reminder': 1,
      'task_assigned': 7,
      'task_completed': 3,
      'general': 30
    }
    
    const days = expirationDays[this.type] || 7
    this.expiresAt = new Date(Date.now() + (days * 24 * 60 * 60 * 1000))
  }
  
  next()
})

// Static method to get unread count for user
notificationSchema.statics.getUnreadCount = function(userId) {
  return this.countDocuments({
    recipient: userId,
    read: false,
    expiresAt: { $gt: new Date() }
  })
}

// Static method to get recent notifications for user
notificationSchema.statics.getRecent = function(userId, limit = 10) {
  return this.find({
    recipient: userId,
    expiresAt: { $gt: new Date() }
  })
  .populate('sender', 'firstName lastName')
  .sort({ createdAt: -1 })
  .limit(limit)
}

// Static method to mark all as read for user
notificationSchema.statics.markAllAsRead = function(userId) {
  return this.updateMany(
    { recipient: userId, read: false },
    { read: true, readAt: new Date() }
  )
}

// Instance method to mark as read
notificationSchema.methods.markAsRead = function() {
  this.read = true
  this.readAt = new Date()
  return this.save()
}

// Instance method to check if user can read
notificationSchema.methods.canRead = function(userId) {
  return this.recipient.toString() === userId.toString()
}

const Notification = mongoose.model('Notification', notificationSchema)

export default Notification
