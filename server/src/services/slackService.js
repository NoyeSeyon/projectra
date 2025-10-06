import axios from 'axios'

/**
 * Slack Service
 * Handles Slack notifications for contributor portal
 */

const SLACK_BOT_TOKEN = process.env.SLACK_BOT_TOKEN
const SLACK_WEBHOOK_URL = process.env.SLACK_WEBHOOK_URL

// Slack API base URL
const SLACK_API_BASE = 'https://slack.com/api'

/**
 * Send notification to Slack project channel
 * @param {string} type - 'project' or 'personal'
 * @param {string} targetId - Project ID or User ID
 * @param {Object} notification - Notification data
 */
export const sendSlackNotification = async (type, targetId, notification) => {
  try {
    if (!SLACK_BOT_TOKEN) {
      console.warn('Slack bot token not configured')
      return false
    }

    let channelId = null
    let userId = null

    if (type === 'project') {
      // Get or create project channel
      channelId = await getProjectChannel(targetId)
    } else if (type === 'personal') {
      // Get user's Slack ID
      userId = await getUserSlackId(targetId)
    }

    if (!channelId && !userId) {
      console.warn('Could not determine Slack target')
      return false
    }

    // Format the message
    const message = formatSlackMessage(notification)

    // Send the message
    const response = await axios.post(`${SLACK_API_BASE}/chat.postMessage`, {
      channel: channelId || userId,
      text: message.text,
      blocks: message.blocks,
      attachments: message.attachments
    }, {
      headers: {
        'Authorization': `Bearer ${SLACK_BOT_TOKEN}`,
        'Content-Type': 'application/json'
      }
    })

    if (response.data.ok) {
      console.log('Slack notification sent successfully')
      return true
    } else {
      console.error('Slack API error:', response.data.error)
      return false
    }

  } catch (error) {
    console.error('Error sending Slack notification:', error.message)
    return false
  }
}

/**
 * Get or create project channel
 * @param {string} projectId - Project ID
 * @returns {string|null} - Channel ID or null
 */
const getProjectChannel = async (projectId) => {
  try {
    // Try to find existing channel
    const channelName = `project-${projectId}`
    
    const response = await axios.get(`${SLACK_API_BASE}/conversations.list`, {
      headers: {
        'Authorization': `Bearer ${SLACK_BOT_TOKEN}`
      }
    })

    if (response.data.ok) {
      const existingChannel = response.data.channels.find(
        channel => channel.name === channelName
      )
      
      if (existingChannel) {
        return existingChannel.id
      }
    }

    // Create new channel if not found
    const createResponse = await axios.post(`${SLACK_API_BASE}/conversations.create`, {
      name: channelName,
      is_private: false
    }, {
      headers: {
        'Authorization': `Bearer ${SLACK_BOT_TOKEN}`,
        'Content-Type': 'application/json'
      }
    })

    if (createResponse.data.ok) {
      console.log(`Created Slack channel: ${channelName}`)
      return createResponse.data.channel.id
    }

    return null

  } catch (error) {
    console.error('Error getting/creating project channel:', error.message)
    return null
  }
}

/**
 * Get user's Slack ID
 * @param {string} userId - User ID
 * @returns {string|null} - Slack ID or null
 */
const getUserSlackId = async (userId) => {
  try {
    // This would typically involve looking up the user's Slack ID
    // from your database or user profile
    // For now, we'll return null as this requires Slack user mapping
    console.log(`Looking up Slack ID for user: ${userId}`)
    return null

  } catch (error) {
    console.error('Error getting user Slack ID:', error.message)
    return null
  }
}

/**
 * Format Slack message
 * @param {Object} notification - Notification data
 * @returns {Object} - Formatted message
 */
const formatSlackMessage = (notification) => {
  const { type, message, taskId, projectId, assignee, createdBy } = notification

  let text = message
  let blocks = []
  let attachments = []

  switch (type) {
    case 'subtask_created':
      text = `🎯 *New Sub-task Created*\n${message}`
      blocks = [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `🎯 *New Sub-task Created*\n${message}`
          }
        },
        {
          type: 'context',
          elements: [
            {
              type: 'mrkdwn',
              text: `Task ID: ${taskId}`
            }
          ]
        }
      ]
      break

    case 'task_assigned':
      text = `📋 *Task Assigned*\n${message}`
      blocks = [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `📋 *Task Assigned*\n${message}`
          }
        },
        {
          type: 'context',
          elements: [
            {
              type: 'mrkdwn',
              text: `Task ID: ${taskId} | Project ID: ${projectId}`
            }
          ]
        }
      ]
      break

    case 'task_completed':
      text = `✅ *Task Completed*\n${message}`
      blocks = [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `✅ *Task Completed*\n${message}`
          }
        },
        {
          type: 'context',
          elements: [
            {
              type: 'mrkdwn',
              text: `Task ID: ${taskId} | Project ID: ${projectId}`
            }
          ]
        }
      ]
      break

    case 'task_started':
      text = `🚀 *Task Started*\n${message}`
      blocks = [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `🚀 *Task Started*\n${message}`
          }
        },
        {
          type: 'context',
          elements: [
            {
              type: 'mrkdwn',
              text: `Task ID: ${taskId} | Project ID: ${projectId}`
            }
          ]
        }
      ]
      break

    default:
      text = message
      blocks = [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: message
          }
        }
      ]
  }

  // Add color coding based on type
  let color = '#36a64f' // Green by default
  if (type === 'task_assigned') color = '#2196F3' // Blue
  if (type === 'task_completed') color = '#4CAF50' // Green
  if (type === 'task_started') color = '#FF9800' // Orange

  attachments = [
    {
      color: color,
      fields: [
        {
          title: 'Type',
          value: type,
          short: true
        },
        {
          title: 'Timestamp',
          value: new Date().toISOString(),
          short: true
        }
      ]
    }
  ]

  return { text, blocks, attachments }
}

/**
 * Send webhook notification (fallback method)
 * @param {Object} data - Notification data
 */
export const sendWebhookNotification = async (data) => {
  try {
    if (!SLACK_WEBHOOK_URL) {
      console.warn('Slack webhook URL not configured')
      return false
    }

    const payload = {
      text: data.message,
      channel: data.channel || '#general',
      username: 'ProJectra Bot',
      icon_emoji: ':robot_face:',
      attachments: [
        {
          color: data.color || '#36a64f',
          fields: [
            {
              title: 'Project',
              value: data.project || 'N/A',
              short: true
            },
            {
              title: 'Type',
              value: data.type || 'notification',
              short: true
            }
          ],
          footer: 'ProJectra Contributor Portal',
          ts: Math.floor(Date.now() / 1000)
        }
      ]
    }

    const response = await axios.post(SLACK_WEBHOOK_URL, payload, {
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (response.status === 200) {
      console.log('Webhook notification sent successfully')
      return true
    } else {
      console.error('Webhook notification failed:', response.status)
      return false
    }

  } catch (error) {
    console.error('Error sending webhook notification:', error.message)
    return false
  }
}

/**
 * Test Slack connection
 * @returns {boolean} - Connection status
 */
export const testSlackConnection = async () => {
  try {
    if (!SLACK_BOT_TOKEN) {
      return false
    }

    const response = await axios.get(`${SLACK_API_BASE}/auth.test`, {
      headers: {
        'Authorization': `Bearer ${SLACK_BOT_TOKEN}`
      }
    })

    return response.data.ok

  } catch (error) {
    console.error('Slack connection test failed:', error.message)
    return false
  }
}
