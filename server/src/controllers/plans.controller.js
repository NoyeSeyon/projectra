import { Plan } from '../models/Plan.js'
import { User } from '../models/User.js'

// Get all plans with user counts
export const getPlans = async (req, res) => {
  try {
    const { search, isActive } = req.query
    
    // Build query filters
    const filters = {}
    if (search) {
      filters.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ]
    }
    if (isActive !== undefined) {
      filters.isActive = isActive === 'true'
    }

    // Get plans with user counts
    const plans = await Plan.find(filters).lean()
    
    // Add user count for each plan
    const plansWithUserCount = await Promise.all(
      plans.map(async (plan) => {
        const userCount = await User.countDocuments({ planId: plan._id })
        return {
          ...plan,
          userCount
        }
      })
    )

    res.json({
      success: true,
      plans: plansWithUserCount
    })
  } catch (error) {
    console.error('Get plans error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch plans',
      error: error.message
    })
  }
}

// Create a new plan
export const createPlan = async (req, res) => {
  try {
    const {
      name,
      description,
      priceMonthly,
      priceYearly,
      features,
      maxUsers,
      maxProjects,
      maxStorage,
      isPopular,
      isActive
    } = req.body

    // Validate required fields
    if (!name || !description || priceMonthly === undefined || priceYearly === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: name, description, priceMonthly, priceYearly'
      })
    }

    const plan = await Plan.create({
      name,
      description,
      priceMonthly,
      priceYearly,
      features: features || [],
      maxUsers: maxUsers || 1,
      maxProjects: maxProjects || 1,
      maxStorage: maxStorage || 1,
      isPopular: isPopular || false,
      isActive: isActive !== undefined ? isActive : true
    })

    res.status(201).json({
      success: true,
      plan
    })
  } catch (error) {
    console.error('Create plan error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create plan',
      error: error.message
    })
  }
}

// Update a plan
export const updatePlan = async (req, res) => {
  try {
    const { id } = req.params
    const updateData = req.body

    const plan = await Plan.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    )

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Plan not found'
      })
    }

    res.json({
      success: true,
      plan
    })
  } catch (error) {
    console.error('Update plan error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update plan',
      error: error.message
    })
  }
}

// Delete a plan
export const deletePlan = async (req, res) => {
  try {
    const { id } = req.params

    // Check if any users are subscribed to this plan
    const userCount = await User.countDocuments({ planId: id })
    if (userCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete plan. ${userCount} users are currently subscribed to this plan.`
      })
    }

    const plan = await Plan.findByIdAndDelete(id)

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Plan not found'
      })
    }

    res.json({
      success: true,
      message: 'Plan deleted successfully'
    })
  } catch (error) {
    console.error('Delete plan error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to delete plan',
      error: error.message
    })
  }
}

// Get plan by ID
export const getPlanById = async (req, res) => {
  try {
    const { id } = req.params

    const plan = await Plan.findById(id).lean()
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Plan not found'
      })
    }

    // Add user count
    const userCount = await User.countDocuments({ planId: id })
    const planWithUserCount = {
      ...plan,
      userCount
    }

    res.json({
      success: true,
      plan: planWithUserCount
    })
  } catch (error) {
    console.error('Get plan by ID error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch plan',
      error: error.message
    })
  }
}
