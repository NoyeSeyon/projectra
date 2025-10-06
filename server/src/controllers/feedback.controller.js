import { Feedback } from '../models/Feedback.js'
import { User } from '../models/User.js'

export const getAllFeedbacks = async (req, res) => {
  try {
    const { search, category, status, priority } = req.query

    // Build query filters
    const query = {}
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } }
      ]
    }

    if (category) {
      query.category = category
    }

    if (status) {
      query.status = status
    }

    if (priority) {
      query.priority = priority
    }

    const feedbacks = await Feedback.find(query)
      .populate('submittedBy', 'firstName lastName email role jobRole avatarUrl')
      .populate('assignedTo', 'firstName lastName email role jobRole avatarUrl')
      .populate('comments.author', 'firstName lastName email role avatarUrl')
      .sort({ createdAt: -1 })
      .lean()

    res.json({
      success: true,
      feedbacks
    })
  } catch (error) {
    console.error('Get admin feedbacks error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch feedbacks',
      error: error.message
    })
  }
}

export const createFeedback = async (req, res) => {
  try {
    // Extract user info from authenticated user
    const userId = req.user._id

    const {
      title,
      description,
      category,
      priority,
      tags = [],
      attachments = []
    } = req.body

    const feedback = new Feedback({
      title,
      description,
      category,
      priority,
      submittedBy: userId,
      tags,
      attachments,
      upvotes: 0,
      downvotes: 0,
      comments: [],
      status: 'open'
    })

    await feedback.save()

    // Populate the feedback with user details
    await feedback.populate('submittedBy', 'firstName lastName email role jobRole avatarUrl')

    res.status(201).json({
      success: true,
      message: 'Feedback created successfully',
      feedback
    })
  } catch (error) {
    console.error('Create feedback error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create feedback',
      error: error.message
    })
  }
}

export const updateFeedback = async (req, res) => {
  try {
    const { id } = req.params
    const updates = req.body

    // Only allow admin to update these fields
    const allowedUpdates = ['status', 'priority', 'assignedTo', 'resolution']
    const updateData = {}

    Object.keys(updates).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updateData[key] = updates[key]
      }
    })

    const feedback = await Feedback.findByIdAndUpdate(
      id,
      { ...updateData, updatedAt: new Date() },
      { new: true }
    )
    .populate('submittedBy', 'firstName lastName email role jobRole avatarUrl')
    .populate('assignedTo', 'firstName lastName email role jobRole avatarUrl')
    .populate('comments.author', 'firstName lastName email role avatarUrl')

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      })
    }

    res.json({
      success: true,
      message: 'Feedback updated successfully',
      feedback
    })
  } catch (error) {
    console.error('Update feedback error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update feedback',
      error: error.message
    })
  }
}

export const deleteFeedback = async (req, res) => {
  try {
    const { id } = req.params

    const feedback = await Feedback.findByIdAndDelete(id)

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      })
    }

    res.json({
      success: true,
      message: 'Feedback deleted successfully'
    })
  } catch (error) {
    console.error('Delete feedback error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to delete feedback',
      error: error.message
    })
  }
}

export const getFeedbackById = async (req, res) => {
  try {
    const { id } = req.params

    const feedback = await Feedback.findById(id)
      .populate('submittedBy', 'firstName lastName email role jobRole avatarUrl')
      .populate('assignedTo', 'firstName lastName email role jobRole avatarUrl')
      .populate('comments.author', 'firstName lastName email role avatarUrl')

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      })
    }

    res.json({
      success: true,
      feedback
    })
  } catch (error) {
    console.error('Get feedback error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch feedback',
      error: error.message
    })
  }
}

export const addCommentToFeedback = async (req, res) => {
  try {
    const { id } = req.params
    const { content } = req.body
    const userId = req.user._id

    const feedback = await Feedback.findById(id)

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      })
    }

    const comment = {
      content,
      author: userId,
      createdAt: new Date(),
      updatedAt: new Date()
    }

    feedback.comments.push(comment)
    await feedback.save()

    // Populate the comment with author details
    await feedback.populate('comments.author', 'firstName lastName email role avatarUrl')

    res.json({
      success: true,
      message: 'Comment added successfully',
      feedback
    })
  } catch (error) {
    console.error('Add comment error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to add comment',
      error: error.message
    })
  }
}

export const updateFeedbackVotes = async (req, res) => {
  try {
    const { id } = req.params
    const { vote } = req.body // 'upvote' or 'downvote'

    const feedback = await Feedback.findById(id)

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found'
      })
    }

    if (vote === 'upvote') {
      feedback.upvotes += 1
    } else if (vote === 'downvote') {
      feedback.downvotes += 1
    }

    await feedback.save()

    res.json({
      success: true,
      message: 'Vote recorded successfully',
      feedback: {
        upvotes: feedback.upvotes,
        downvotes: feedback.downvotes
      }
    })
  } catch (error) {
    console.error('Update feedback votes error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update votes',
      error: error.message
    })
  }
}