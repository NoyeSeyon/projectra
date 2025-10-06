import { Issue } from '../models/Issue.js'
import { User } from '../models/User.js'

export const getAllIssues = async (req, res) => {
  try {
    const { search, category, status, severity } = req.query

    // Build query filters
    const query = {}
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { labels: { $regex: search, $options: 'i' } }
      ]
    }

    if (category) {
      query.category = category
    }

    if (status) {
      query.status = status
    }

    if (severity) {
      query.severity = severity
    }

    const issues = await Issue.find(query)
      .populate('reporter', 'firstName lastName email role jobRole avatarUrl')
      .populate('assignee', 'firstName lastName email role jobRole avatarUrl')
      .populate('subtasks.assignee', 'firstName lastName email role jobRole')
      .sort({ createdAt: -1 })
      .lean()

    res.json({
      success: true,
      issues
    })
  } catch (error) {
    console.error('Get admin issues error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch issues',
      error: error.message
    })
  }
}

export const createIssue = async (req, res) => {
  try {
    // Extract user info from authenticated user
    const userId = req.user._id

    const {
      title,
      description,
      category,
      severity,
      type,
      labels = [],
      attachments = [],
      affectedComponents = [],
      affectedVersions = [],
      reproductionSteps = [],
      expectedBehavior,
      actualBehavior,
      environment = {}
    } = req.body

    const issue = new Issue({
      title,
      description,
      category,
      severity,
      type,
      reporter: userId,
      labels,
      attachments,
      affectedComponents,
      affectedVersions,
      reproductionSteps,
      expectedBehavior,
      actualBehavior,
      environment,
      linkedIssues: [],
      subtasks: [],
      status: 'open'
    })

    await issue.save()

    // Populate the issue with reporter details
    await issue.populate('reporter', 'firstName lastName email role jobRole avatarUrl')

    res.status(201).json({
      success: true,
      message: 'Issue created successfully',
      issue
    })
  } catch (error) {
    console.error('Create issue error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create issue',
      error: error.message
    })
  }
}

export const updateIssue = async (req, res) => {
  try {
    const { id } = req.params
    const updates = req.body

    // Only allow admin to update these fields
    const allowedUpdates = ['status', 'severity', 'category', 'assignee', 'milestone', 'resolution']
    const updateData = {}

    Object.keys(updates).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updateData[key] = updates[key]
      }
    })

    const issue = await Issue.findByIdAndUpdate(
      id,
      { ...updateData, updatedAt: new Date() },
      { new: true }
    )
    .populate('reporter', 'firstName lastName email role jobRole avatarUrl')
    .populate('assignee', 'firstName lastName email role jobRole avatarUrl')
    .populate('subtasks.assignee', 'firstName lastName email role jobRole')

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found'
      })
    }

    res.json({
      success: true,
      message: 'Issue updated successfully',
      issue
    })
  } catch (error) {
    console.error('Update issue error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update issue',
      error: error.message
    })
  }
}

export const deleteIssue = async (req, res) => {
  try {
    const { id } = req.params

    const issue = await Issue.findByIdAndDelete(id)

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found'
      })
    }

    res.json({
      success: true,
      message: 'Issue deleted successfully'
    })
  } catch (error) {
    console.error('Delete issue error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to delete issue',
      error: error.message
    })
  }
}

export const getIssueById = async (req, res) => {
  try {
    const { id } = req.params

    const issue = await Issue.findById(id)
      .populate('reporter', 'firstName lastName email role jobRole avatarUrl')
      .populate('assignee', 'firstName lastName email role jobRole avatarUrl')
      .populate('subtasks.assignee', 'firstName lastName email role jobRole')

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found'
      })
    }

    res.json({
      success: true,
      issue
    })
  } catch (error) {
    console.error('Get issue error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch issue',
      error: error.message
    })
  }
}

export const addSubtaskToIssue = async (req, res) => {
  try {
    const { id } = req.params
    const { title, assignee } = req.body

    const issue = await Issue.findById(id)

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found'
      })
    }

    const subtask = {
      title,
      status: 'open',
      assignee: assignee || null
    }

    issue.subtasks.push(subtask)
    await issue.save()

    // Populate subtasks
    await issue.populate('subtasks.assignee', 'firstName lastName email role jobRole')

    res.json({
      success: true,
      message: 'Subtask added successfully',
      issue
    })
  } catch (error) {
    console.error('Add subtask error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to add subtask',
      error: error.message
    })
  }
}

export const updateSubtaskStatus = async (req, res) => {
  try {
    const { id, subtaskId } = req.params
    const { status } = req.body

    const issue = await Issue.findById(id)

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found'
      })
    }

    const subtask = issue.subtasks.id(subtaskId)
    if (!subtask) {
      return res.status(404).json({
        success: false,
        message: 'Subtask not found'
      })
    }

    subtask.status = status
    await issue.save()

    // Populate subtasks
    await issue.populate('subtasks.assignee', 'firstName lastName email role jobRole')

    res.json({
      success: true,
      message: 'Subtask status updated successfully',
      issue
    })
  } catch (error) {
    console.error('Update subtask status error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update subtask status',
      error: error.message
    })
  }
}
