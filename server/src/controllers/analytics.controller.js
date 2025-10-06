import { User } from '../models/User.js'
import { Project } from '../models/Project.js'
import { Task } from '../models/Task.js'
import { generateAIAnalysis } from '../utils/ai.js'

// Get comprehensive analytics data
export const getAnalytics = async (req, res) => {
  try {
    console.log('Analytics request received:', req.query)
    const { timeRange, batch, role, company } = req.query
    
    // Calculate date range
    const now = new Date()
    let startDate = new Date()
    
    switch (timeRange) {
      case '7d':
        startDate.setDate(now.getDate() - 7)
        break
      case '30d':
        startDate.setDate(now.getDate() - 30)
        break
      case '90d':
        startDate.setDate(now.getDate() - 90)
        break
      case '1y':
        startDate.setFullYear(now.getFullYear() - 1)
        break
      default:
        startDate.setDate(now.getDate() - 30)
    }

    // Build query filters
    const userFilters = { createdAt: { $gte: startDate } }
    if (role !== 'all') userFilters.role = role
    if (batch !== 'all') userFilters.batch = batch
    if (company !== 'all') userFilters.companyId = company

    // Get all users with performance metrics
    console.log('User filters:', userFilters)
    const users = await User.find(userFilters)
      .populate('companyId', 'name industryType')
      .lean()
    console.log('Found users:', users.length)

    // Calculate performance metrics for each user
    const userPerformances = await Promise.all(
      users.map(async (user) => {
        const performanceMetrics = await calculateUserPerformance(user._id, startDate)
        return {
          ...user,
          performanceMetrics,
          recentActivity: await getRecentActivity(user._id, startDate)
        }
      })
    )

    // Calculate analytics data
    const analyticsData = {
      totalUsers: users.length,
      activeUsers: users.filter(u => u.status === 'active').length,
      projectManagers: users.filter(u => u.role === 'ProjectManager').length,
      contributors: users.filter(u => u.role === 'Contributor').length,
      averagePerformance: calculateAveragePerformance(userPerformances),
      topPerformers: getTopPerformers(userPerformances, 10),
      batchPerformance: calculateBatchPerformance(userPerformances),
      rolePerformance: calculateRolePerformance(userPerformances),
      companyPerformance: calculateCompanyPerformance(userPerformances),
      monthlyTrends: await calculateMonthlyTrends(startDate)
    }

    res.json({
      success: true,
      analytics: analyticsData,
      userPerformances
    })
  } catch (error) {
    console.error('Analytics error:', error)
    console.error('Error stack:', error.stack)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch analytics data',
      error: error.message,
      stack: error.stack
    })
  }
}

// Generate AI analysis of performance data
export const generateAIAnalysisController = async (req, res) => {
  try {
    const { analyticsData, userPerformances, timeRange } = req.body

    const analysis = await generateAIAnalysis({
      analyticsData,
      userPerformances,
      timeRange
    })

    res.json({
      success: true,
      analysis
    })
  } catch (error) {
    console.error('AI Analysis error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to generate AI analysis',
      error: error.message
    })
  }
}

// Helper function to calculate user performance
async function calculateUserPerformance(userId, startDate) {
  try {
    // Get user's tasks
    const tasks = await Task.find({
      $or: [
        { assignedTo: userId },
        { createdBy: userId }
      ],
      createdAt: { $gte: startDate }
    }).lean()

    const tasksAssigned = tasks.length
    const tasksCompleted = tasks.filter(t => t.status === 'completed').length
    const completionRate = tasksAssigned > 0 ? (tasksCompleted / tasksAssigned) * 100 : 0

    // Calculate average task time
    const completedTasks = tasks.filter(t => t.status === 'completed' && t.completedAt)
    const averageTaskTime = completedTasks.length > 0 
      ? completedTasks.reduce((sum, task) => {
          const duration = new Date(task.completedAt) - new Date(task.createdAt)
          return sum + duration
        }, 0) / completedTasks.length / (1000 * 60 * 60) // Convert to hours
      : 0

    // Calculate quality score based on task completion and feedback
    const qualityScore = Math.min(100, completionRate + (averageTaskTime > 0 ? 20 : 0))

    // Calculate collaboration score based on team interactions
    const collaborationScore = Math.min(100, 70 + (tasksAssigned * 2))

    // Calculate leadership score (higher for Project Managers)
    const user = await User.findById(userId).lean()
    const leadershipScore = user.role === 'ProjectManager' 
      ? Math.min(100, 80 + (tasksAssigned * 1.5))
      : Math.min(100, 60 + (tasksAssigned * 1))

    // Calculate innovation score based on task complexity
    const innovationScore = Math.min(100, 65 + (tasksAssigned * 1.2))

    // Calculate overall score
    const overallScore = (
      qualityScore * 0.3 +
      collaborationScore * 0.25 +
      leadershipScore * 0.2 +
      innovationScore * 0.25
    )

    return {
      tasksCompleted,
      tasksAssigned,
      completionRate,
      averageTaskTime,
      qualityScore,
      collaborationScore,
      leadershipScore,
      innovationScore,
      overallScore
    }
  } catch (error) {
    console.error('Error calculating user performance:', error)
    return {
      tasksCompleted: 0,
      tasksAssigned: 0,
      completionRate: 0,
      averageTaskTime: 0,
      qualityScore: 0,
      collaborationScore: 0,
      leadershipScore: 0,
      innovationScore: 0,
      overallScore: 0
    }
  }
}

// Helper function to get recent activity
async function getRecentActivity(userId, startDate) {
  try {
    const tasks = await Task.find({
      $or: [
        { assignedTo: userId },
        { createdBy: userId }
      ],
      createdAt: { $gte: startDate }
    })
    .sort({ createdAt: -1 })
    .limit(5)
    .lean()

    return tasks.map(task => ({
      type: 'task',
      description: `Task: ${task.title}`,
      timestamp: task.createdAt,
      score: task.status === 'completed' ? 10 : 5
    }))
  } catch (error) {
    console.error('Error getting recent activity:', error)
    return []
  }
}

// Helper function to calculate average performance
function calculateAveragePerformance(userPerformances) {
  if (userPerformances.length === 0) return 0
  const total = userPerformances.reduce((sum, user) => sum + user.performanceMetrics.overallScore, 0)
  return total / userPerformances.length
}

// Helper function to get top performers
function getTopPerformers(userPerformances, limit = 10) {
  return userPerformances
    .sort((a, b) => b.performanceMetrics.overallScore - a.performanceMetrics.overallScore)
    .slice(0, limit)
}

// Helper function to calculate batch performance
function calculateBatchPerformance(userPerformances) {
  const batchMap = new Map()
  
  userPerformances.forEach(user => {
    const batch = user.batch || 'No Batch'
    if (!batchMap.has(batch)) {
      batchMap.set(batch, {
        batch,
        totalScore: 0,
        userCount: 0,
        topPerformer: user.firstName + ' ' + user.lastName
      })
    }
    
    const batchData = batchMap.get(batch)
    batchData.totalScore += user.performanceMetrics.overallScore
    batchData.userCount += 1
    
    if (user.performanceMetrics.overallScore > batchData.totalScore / batchData.userCount) {
      batchData.topPerformer = user.firstName + ' ' + user.lastName
    }
  })
  
  return Array.from(batchMap.values()).map(batch => ({
    ...batch,
    averageScore: batch.totalScore / batch.userCount
  }))
}

// Helper function to calculate role performance
function calculateRolePerformance(userPerformances) {
  const roleMap = new Map()
  
  userPerformances.forEach(user => {
    if (!roleMap.has(user.role)) {
      roleMap.set(user.role, {
        role: user.role,
        totalScore: 0,
        userCount: 0
      })
    }
    
    const roleData = roleMap.get(user.role)
    roleData.totalScore += user.performanceMetrics.overallScore
    roleData.userCount += 1
  })
  
  return Array.from(roleMap.values()).map(role => ({
    ...role,
    averageScore: role.totalScore / role.userCount
  }))
}

// Helper function to calculate company performance
function calculateCompanyPerformance(userPerformances) {
  const companyMap = new Map()
  
  userPerformances.forEach(user => {
    const company = user.companyId?.name || 'No Company'
    if (!companyMap.has(company)) {
      companyMap.set(company, {
        company,
        totalScore: 0,
        userCount: 0
      })
    }
    
    const companyData = companyMap.get(company)
    companyData.totalScore += user.performanceMetrics.overallScore
    companyData.userCount += 1
  })
  
  return Array.from(companyMap.values()).map(company => ({
    ...company,
    averageScore: company.totalScore / company.userCount
  }))
}

// Helper function to calculate monthly trends
async function calculateMonthlyTrends(startDate) {
  try {
    const trends = []
    const now = new Date()
    const months = Math.ceil((now - startDate) / (1000 * 60 * 60 * 24 * 30))
    
    for (let i = 0; i < months; i++) {
      const monthStart = new Date(startDate)
      monthStart.setMonth(monthStart.getMonth() + i)
      const monthEnd = new Date(monthStart)
      monthEnd.setMonth(monthEnd.getMonth() + 1)
      
      const monthUsers = await User.find({
        createdAt: { $gte: monthStart, $lt: monthEnd }
      }).lean()
      
      const monthTasks = await Task.find({
        createdAt: { $gte: monthStart, $lt: monthEnd }
      }).lean()
      
      trends.push({
        month: monthStart.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        performance: 75 + Math.random() * 20, // Mock data for now
        tasksCompleted: monthTasks.filter(t => t.status === 'completed').length,
        newUsers: monthUsers.length
      })
    }
    
    return trends
  } catch (error) {
    console.error('Error calculating monthly trends:', error)
    return []
  }
}
