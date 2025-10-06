import Notification from '../models/Notification.js'
import { User } from '../models/User.js'
import { Task } from '../models/Task.js'
import { sendSlackNotification } from './slackService.js'

/**
 * Notification Service
 * Handles in-app and external notifications for contributor portal
 */

/**
 * Send notification to user
 * @param {string} type - Notification type
 * @param {Object} data - Notification data
 */
export const sendNotification = async (type, data) => {
  try {
    const notification = await createNotification(type, data)
    
    if (notification) {
      // Send Slack notification as well
      await sendSlackNotification('personal', data.assigneeId || data.userId, {
        type: type,
        message: notification.message,
        taskId: data.taskId,
        projectId: data.projectId
      })
      
      return notification
    }
    
    return null
    
  } catch (error) {
    console.error('Error sending notification:', error.message)
    return null
  }
}

/**
 * Create notification record
 * @param {string} type - Notification type
 * @param {Object} data - Notification data
 * @returns {Object|null} - Created notification
 */
const createNotification = async (type, data) => {
  try {
    const notificationData = {
      type: type,
      recipient: data.assigneeId || data.userId,
      sender: data.createdBy || data.assignedBy || data.completedBy,
      title: getNotificationTitle(type),
      message: getNotificationMessage(type, data),
      data: {
        taskId: data.taskId,
        projectId: data.projectId,
        ...data
      },
      read: false
    }

    const notification = new Notification(notificationData)
    await notification.save()
    
    return notification
    
  } catch (error) {
    console.error('Error creating notification:', error.message)
    return null
  }
}

/**
 * Get notification title based on type
 * @param {string} type - Notification type
 * @returns {string} - Notification title
 */
const getNotificationTitle = (type) => {
  const titles = {
    'task_assigned': 'New Task Assigned',
    'task_completed': 'Task Completed',
    'task_started': 'Task Started',
    'subtask_created': 'New Sub-task Created',
    'role_changed': 'Role Changed',
    'project_updated': 'Project Updated',
    'deadline_reminder': 'Deadline Reminder',
    'team_member_added': 'New Team Member',
    'team_member_removed': 'Team Member Removed'
  }
  
  return titles[type] || 'Notification'
}

/**
 * Get notification message based on type and data
 * @param {string} type - Notification type
 * @param {Object} data - Notification data
 * @returns {string} - Notification message
 */
const getNotificationMessage = (type, data) => {
  switch (type) {
    case 'task_assigned':
      return `You have been assigned a new task${data.taskTitle ? `: ${data.taskTitle}` : ''}`
    
    case 'task_completed':
      return `Task "${data.taskTitle || 'Unknown'}" has been completed`
    
    case 'task_started':
      return `Task "${data.taskTitle || 'Unknown'}" has been started`
    
    case 'subtask_created':
      return `A new sub-task has been created${data.taskTitle ? `: ${data.taskTitle}` : ''}`
    
    case 'role_changed':
      return `Your role has been changed to ${data.newRole || 'Unknown'}`
    
    case 'project_updated':
      return `Project "${data.projectName || 'Unknown'}" has been updated`
    
    case 'deadline_reminder':
      return `Reminder: Task "${data.taskTitle || 'Unknown'}" is due ${data.dueDate || 'soon'}`
    
    case 'team_member_added':
      return `A new team member has been added to the project`
    
    case 'team_member_removed':
      return `A team member has been removed from the project`
    
    default:
      return 'You have a new notification'
  }
}

/**
 * Get user notifications
 * @param {string} userId - User ID
 * @param {Object} options - Query options
 * @returns {Array} - User notifications
 */
export const getUserNotifications = async (userId, options = {}) => {
  try {
    const { limit = 20, offset = 0, unreadOnly = false } = options
    
    const query = { recipient: userId }
    if (unreadOnly) {
      query.read = false
    }
    
    const notifications = await Notification.find(query)
      .populate('sender', 'firstName lastName')
      .populate('recipient', 'firstName lastName')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(offset)
    
    return notifications
    
  } catch (error) {
    console.error('Error getting user notifications:', error.message)
    return []
  }
}

/**
 * Mark notification as read
 * @param {string} notificationId - Notification ID
 * @param {string} userId - User ID
 * @returns {boolean} - Success status
 */
export const markNotificationAsRead = async (notificationId, userId) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, recipient: userId },
      { read: true, readAt: new Date() },
      { new: true }
    )
    
    return !!notification
    
  } catch (error) {
    console.error('Error marking notification as read:', error.message)
    return false
  }
}

/**
 * Mark all notifications as read for user
 * @param {string} userId - User ID
 * @returns {boolean} - Success status
 */
export const markAllNotificationsAsRead = async (userId) => {
  try {
    await Notification.updateMany(
      { recipient: userId, read: false },
      { read: true, readAt: new Date() }
    )
    
    return true
    
  } catch (error) {
    console.error('Error marking all notifications as read:', error.message)
    return false
  }
}

/**
 * Get notification count for user
 * @param {string} userId - User ID
 * @returns {number} - Unread notification count
 */
export const getNotificationCount = async (userId) => {
  try {
    const count = await Notification.countDocuments({
      recipient: userId,
      read: false
    })
    
    return count
    
  } catch (error) {
    console.error('Error getting notification count:', error.message)
    return 0
  }
}

/**
 * Delete old notifications
 * @param {number} daysOld - Days old threshold
 * @returns {number} - Number of deleted notifications
 */
export const deleteOldNotifications = async (daysOld = 30) => {
  try {
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - daysOld)
    
    const result = await Notification.deleteMany({
      createdAt: { $lt: cutoffDate },
      read: true
    })
    
    console.log(`Deleted ${result.deletedCount} old notifications`)
    return result.deletedCount
    
  } catch (error) {
    console.error('Error deleting old notifications:', error.message)
    return 0
  }
}

/**
 * Send deadline reminder notifications
 * @returns {number} - Number of reminders sent
 */
export const sendDeadlineReminders = async () => {
  try {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    tomorrow.setHours(23, 59, 59, 999)
    
    const dayAfter = new Date()
    dayAfter.setDate(dayAfter.getDate() + 2)
    dayAfter.setHours(0, 0, 0, 0)
    
    // Find tasks due tomorrow
    const tasks = await Task.find({
      dueDate: { $gte: tomorrow, $lt: dayAfter },
      status: { $nin: ['completed', 'cancelled'] }
    })
    .populate('assignee', 'firstName lastName')
    .populate('projectId', 'name')
    
    let remindersSent = 0
    
    for (const task of tasks) {
      await sendNotification('deadline_reminder', {
        userId: task.assignee._id,
        taskId: task._id,
        projectId: task.projectId._id,
        taskTitle: task.title,
        dueDate: task.dueDate.toDateString()
      })
      
      remindersSent++
    }
    
    console.log(`Sent ${remindersSent} deadline reminders`)
    return remindersSent
    
  } catch (error) {
    console.error('Error sending deadline reminders:', error.message)
    return 0
  }
}
