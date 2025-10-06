import React, { useEffect, useState } from 'react'
import { 
  Plus, 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Trash2, 
  MoreHorizontal,
  Crown,
  CheckCircle,
  Users,
  Target,
  TrendingUp,
  Globe,
  Shield,
  Star,
  DollarSign,
  Calendar,
  Download,
  RefreshCw,
  Zap,
  Gift,
  Infinity,
  ShoppingBag
} from 'lucide-react'
import { api, getErrorMessage } from '../../services/api'

interface Plan {
  _id: string
  name: string
  description: string
  priceMonthly: number
  priceYearly: number
  features: string[]
  maxUsers: number
  maxProjects: number
  maxStorage: number
  isPopular: boolean
  isActive: boolean
  subscribers: number
  revenue: number
}

interface PlanStats {
  totalPlans: number
  activePlans: number
  totalSubscribers: number
  monthlyRevenue: number
  annualRevenue: number
  newSubscribers: number
}

export default function PlansPage() {
  const [plans, setPlans] = useState<Plan[]>([])
  const [stats, setStats] = useState<PlanStats>({
    totalPlans: 0,
    activePlans: 0,
    totalSubscribers: 0,
    monthlyRevenue: 0,
    annualRevenue: 0,
    newSubscribers: 0
  })
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [priceRangeFilter, setPriceRangeFilter] = useState('all')
  const [showAddModal, setShowAddModal] = useState(false)

  useEffect(() => {
    loadPlans()
  }, [])

  const loadPlans = async () => {
    try {
      setLoading(true)
      // Realistic subscription plan data
      const realisticPlans: Plan[] = [
        {
          _id: 'free-plan',
          name: 'Free',
          description: 'Perfect for individuals getting started',
          priceMonthly: 0,
          priceYearly: 0,
          features: ['Up to 3 projects', 'Basic support', 'Limited storage', 'Team collaboration'],
          maxUsers: 3,
          maxProjects: 5,
          maxStorage: 1,
          isPopular: false,
          isActive: true,
          subscribers: 245,
          revenue: 0
        },
        {
          _id: 'pro-plan',
          name: 'Pro',
          description: 'Ideal for professional teams and growing companies',
          priceMonthly: 29,
          priceYearly: 290,
          features: ['Unlimited projects', 'Priority support', '10GB storage', 'Advanced analytics', 'Custom integrations', 'Team management'],
          maxUsers: 15,
          maxProjects: 50,
          maxStorage: 10,
          isPopular: true,
          isActive: true,
          subscribers: 189,
          revenue: 5481
        },
        {
          _id: 'business-plan',
          name: 'Business',
          description: 'Advanced features for large teams and enterprises',
          priceMonthly: 99,
          priceYearly: 990,
          features: ['Everything in Pro', 'Custom workflows', 'Advanced security', 'White-labeling', 'API access', 'Dedicated support', 'Custom integrations'],
          maxUsers: 100,
          maxProjects: 500,
          maxStorage: 100,
          isPopular: false,
          isActive: true,
          subscribers: 67,
          revenue: 6633
        },
        {
          _id: 'enterprise-plan',
          name: 'Enterprise',
          description: 'Tailored solutions for large organizations',
          priceMonthly: 299,
          priceYearly: 2990,
          features: ['Unlimited everything', 'Custom development', 'On-premise deployment', 'Advanced compliance', '24/7 phone support', 'Training sessions', 'Dedicated account manager'],
          maxUsers: Infinity,
          maxProjects: Infinity,
          maxStorage: 1000,
          isPopular: false,
          isActive: true,
          subscribers: 23,
          revenue: 6877
        },
        {
          _id: 'seasonal-plan',
          name: 'Seasonal',
          description: 'Limited-time offer for students and nonprofits',
          priceMonthly: 15,
          priceYearly: 150,
          features: ['All Pro features', 'Educational discount', 'Student support', 'Non-profit verification', 'Extended trial'],
          maxUsers: 10,
          maxProjects: 25,
          maxStorage: 5,
          isPopular: false,
          isActive: true,
          subscribers: 89,
          revenue: 1335
        },
        {
          _id: 'legacy-plan',
          name: 'Legacy',
          description: 'Deprecated plan for existing customers only',
          priceMonthly: 19,
          priceYearly: 190,
          features: ['Grandfathered features', 'Legacy support', 'Limited updates', 'Basic functionality'],
          maxUsers: 8,
          maxProjects: 20,
          maxStorage: 2,
          isPopular: false,
          isActive: false,
          subscribers: 12,
          revenue: 228
        }
      ]
      setPlans(realisticPlans)
      
      // Calculate stats from realistic data
      const activePlans = realisticPlans.filter(p => p.isActive)
      const totalSubscribers = realisticPlans.reduce((sum, p) => sum + p.subscribers, 0)
      const monthlyRevenue = realisticPlans.reduce((sum, p) => sum + (p.revenue / 12), 0)
      const annualRevenue = realisticPlans.reduce((sum, p) => sum + p.revenue, 0)
      
      setStats({
        totalPlans: realisticPlans.length,
        activePlans: activePlans.length,
        totalSubscribers,
        monthlyRevenue: Math.round(monthlyRevenue),
        annualRevenue: Math.round(annualRevenue),
        newSubscribers: 156 // New this month
      })
    } catch (err) {
      console.error('Error loading plans:', err)
    } finally {
      setLoading(false)
    }
  }

  const getPlanIcon = (planName: string) => {
    switch (planName.toLowerCase()) {
      case 'free': return <Gift className="w-4 h-4" />
      case 'pro': return <Crown className="w-4 h-4" />
      case 'business': return <Target className="w-4 h-4" />
      case 'enterprise': return <Shield className="w-4 h-4" />
      case 'seasonal': return <Star className="w-4 h-4" />
      case 'legacy': return <Zap className="w-4 h-4" />
      default: return <ShoppingBag className="w-4 h-4" />
    }
  }

  const getPlanColor = (planName: string) => {
    switch (planName.toLowerCase()) {
      case 'free': return '#10b981'
      case 'pro': return '#3b82f6'
      case 'business': return '#8b5cf6'
      case 'enterprise': return '#ef4444'
      case 'seasonal': return '#f59e0b'
      case 'legacy': return '#6b7280'
      default: return '#374151'
    }
  }

  const getStatusColor = (isActive: boolean) => {
    return isActive 
      ? 'bg-green-100 text-green-700 border-green-200'
      : 'bg-red-100 text-red-700 border-red-200'
  }

  const formatPrice = (monthly: number, yearly: number) => {
    if (monthly === 0) return 'Free'
    if (yearly === 0) return `$${monthly}/month`
    return `$${monthly}/mo, $${yearly}/year`
  }

  const formatValue = (value: number | typeof Infinity) => {
    if (value === Infinity) return 'Unlimited'
    return value.toString()
  }

  const getSavingsPercentage = (monthly: number, yearly: number) => {
    if (monthly === 0 || yearly === 0) return null
    const monthlyCost = monthly * 12
    const savings = monthlyCost - yearly
    const percentage = Math.round((savings / monthlyCost) * 100)
    return percentage > 0 ? `${percentage}% savings` : null
  }

  const filteredPlans = plans.filter(plan => {
    const matchesSearch = plan.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         plan.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'active' && plan.isActive) ||
                         (statusFilter === 'inactive' && !plan.isActive)
    const matchesPriceRange = priceRangeFilter === 'all' ||
                             (priceRangeFilter === 'free' && plan.priceMonthly === 0) ||
                             (priceRangeFilter === 'low' && plan.priceMonthly > 0 && plan.priceMonthly <= 30) ||
                             (priceRangeFilter === 'medium' && plan.priceMonthly > 30 && plan.priceMonthly <= 100) ||
                             (priceRangeFilter === 'high' && plan.priceMonthly > 100)
    return matchesSearch && matchesStatus && matchesPriceRange
  })

  return (
    <div className="plans-page">
      {/* Header Section */}
      <div className="plans-header">
        <div className="plans-header-content">
          <div className="plans-title-section">
            <h1 className="plans-title">Subscription Plans</h1>
            <p className="plans-subtitle">Manage user subscriptions and pricing tiers</p>
          </div>
          <div className="plans-actions">
            <button 
              className="plans-add-button"
              onClick={() => setShowAddModal(true)}
            >
              <Plus className="w-5 h-5" />
              Add Plan
            </button>
            <button className="plans-export-button">
              <Download className="w-5 h-5" />
              Export Plans
            </button>
            <button className="plans-refresh-button" onClick={loadPlans}>
              <RefreshCw className="w-5 h-5" />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards - Same Design */}
      <div className="plans-stats">
        <div className="plans-stat-card">
          <div className="stat-card-icon blue">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">{stats.totalPlans}</div>
            <div className="stat-card-label">Total Plans</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>+1 this month</span>
            </div>
          </div>
        </div>

        <div className="plans-stat-card">
          <div className="stat-card-icon green">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">{stats.activePlans}</div>
            <div className="stat-card-label">Active Plans</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>All active</span>
            </div>
          </div>
        </div>

        <div className="plans-stat-card">
          <div className="stat-card-icon purple">
            <Users className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">{stats.totalSubscribers.toLocaleString()}</div>
            <div className="stat-card-label">Total Subscribers</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>+{stats.newSubscribers} this month</span>
            </div>
          </div>
        </div>

        <div className="plans-stat-card">
          <div className="stat-card-icon orange">
            <DollarSign className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">${stats.monthlyRevenue.toLocaleString()}</div>
            <div className="stat-card-label">Monthly Revenue</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>+12.5% vs last month</span>
            </div>
          </div>
        </div>

        <div className="plans-stat-card">
          <div className="stat-card-icon red">
            <Target className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">${stats.annualRevenue.toLocaleString()}</div>
            <div className="stat-card-label">Annual Revenue</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>+18.3% vs last year</span>
            </div>
          </div>
        </div>

        <div className="plans-stat-card">
          <div className="stat-card-icon yellow">
            <Crown className="w-6 h-6" />
          </div>
          <div className="stat-card-content">
            <div className="stat-card-number">{plans.find(p => p.isPopular)?.name || 'Pro'}</div>
            <div className="stat-card-label">Most Popular</div>
            <div className="stat-card-change">
              <TrendingUp className="w-4 h-4" />
              <span>{plans.find(p => p.isPopular)?.subscribers || 189} subscribers</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="plans-filters">
        <div className="search-advanced">
          <div className="search-input-wrapper">
            <Search className="search-icon" />
            <input
              type="text"
              placeholder="Search plans..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <select
            value={priceRangeFilter}
            onChange={(e) => setPriceRangeFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Price Ranges</option>
            <option value="free">Free</option>
            <option value="low">Low ($1-$30)</option>
            <option value="medium">Medium ($31-$100)</option>
            <option value="high">High ($100+)</option>
          </select>

          <button className="refresh-button" onClick={loadPlans}>
            <Filter className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Plans Grid - Same Card Design */}
      <div className="plans-grid">
        {filteredPlans.map((plan) => (
          <div key={plan._id} className="plan-card">
            {/* Card Header */}
            <div className="plan-card-header">
              <div className="plan-logo" style={{ backgroundColor: getPlanColor(plan.name) }}>
                {getPlanIcon(plan.name)}
              </div>
              <div className="plan-meta">
                {plan.isPopular && (
                  <div className="plan-popular-badge">
                    <Star className="w-3 h-3" />
                    <span>Most Popular</span>
                  </div>
                )}
                <button className="plan-card-menu">
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Plan Info */}
            <div className="plan-content">
              <h3 className="plan-name">{plan.name}</h3>
              <p className="plan-description">{plan.description}</p>
              
              <div className="plan-pricing">
                <div className="plan-price">
                  {formatPrice(plan.priceMonthly, plan.priceYearly)}
                </div>
                {getSavingsPercentage(plan.priceMonthly, plan.priceYearly) && (
                  <div className="plan-savings">
                    {getSavingsPercentage(plan.priceMonthly, plan.priceYearly)}
                  </div>
                )}
              </div>

              <div className="plan-limits">
                <div className="plan-limit-item">
                  <Users className="w-4 h-4" />
                  <span>{formatValue(plan.maxUsers)} users</span>
                </div>
                <div className="plan-limit-item">
                  <Globe className="w-4 h-4" />
                  <span>{formatValue(plan.maxProjects)} projects</span>
                </div>
                <div className="plan-limit-item">
                  <Download className="w-4 h-4" />
                  <span>{formatValue(plan.maxStorage)} GB storage</span>
                </div>
              </div>

              <div className="plan-features">
                <h4 className="plan-features-title">Key Features:</h4>
                <div className="plan-features-list">
                  {plan.features.slice(0, 4).map((feature, index) => (
                    <div key={index} className="plan-feature-item">
                      <CheckCircle className="w-3 h-3" />
                      <span>{feature}</span>
                    </div>
                  ))}
                  {plan.features.length > 4 && (
                    <div className="plan-feature-more">
                      <span>+{plan.features.length - 4} more features</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="plan-stats">
                <div className="plan-stat">
                  <Users className="w-4 h-4" />
                  <span>{plan.subscribers} subscribers</span>
                </div>
                <div className="plan-stat">
                  <DollarSign className="w-4 h-4" />
                  <span>${plan.revenue.toLocaleString()} ARR</span>
                </div>
              </div>
            </div>

            {/* Card Footer */}
            <div className="plan-card-footer">
              <div className="plan-status">
                <span className={`status-badge ${getStatusColor(plan.isActive)}`}>
                  <div className="status-dot" />
                  {plan.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="plan-actions">
                <button className="action-button view" title="View Details">
                  <Eye className="w-4 h-4" />
                </button>
                <button className="plan-action-button edit" title="Edit Plan">
                  <Edit className="w-4 h-4" />
                </button>
                <button className="action-button delete" title="Delete Plan">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Card Bottom */}
            <div className="plan-card-bottom">
              <span className="plan-created-date">Created recently</span>
              <span className="plan-revenue">${plan.revenue.toLocaleString()} annual revenue</span>
            </div>
          </div>
        ))}
      </div>

      {filteredPlans.length === 0 && !loading && (
        <div className="empty-state">
          <ShoppingBag className="w-12 h-12 text-gray-400" />
          <h3>No plans found</h3>
          <p>Try adjusting your search or add a new plan</p>
          <button className="plans-add-button" onClick={() => setShowAddModal(true)}>
            <Plus className="w-5 h-5" />
            Add Plan
          </button>
        </div>
      )}
    </div>
  )
}