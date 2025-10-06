import React from 'react'
import { Link } from 'react-router-dom'
import { 
  Building2, 
  Users, 
  UserCheck, 
  TrendingUp,
  Plus,
  ArrowRight,
  Calendar,
  Activity
} from 'lucide-react'

export default function AdminDashboard() {
  const stats = [
    {
      name: 'Total Companies',
      value: '24',
      change: '+2 new',
      icon: Building2,
      color: 'blue'
    },
    {
      name: 'Active Users',
      value: '156',
      change: '+12 this week',
      icon: Users,
      color: 'green'
    },
    {
      name: 'Project Managers',
      value: '18',
      change: '+1 new',
      icon: UserCheck,
      color: 'purple'
    },
    {
      name: 'System Health',
      value: '99.8%',
      change: 'Excellent',
      icon: TrendingUp,
      color: 'orange'
    }
  ]

  const recentActivities = [
    { id: 1, action: 'New company registered', company: 'TechCorp Solutions', time: '2 hours ago', type: 'company' },
    { id: 2, action: 'Project manager assigned', user: 'Sarah Johnson', time: '4 hours ago', type: 'user' },
    { id: 3, action: 'System backup completed', time: '6 hours ago', type: 'system' },
    { id: 4, action: 'New user onboarded', user: 'Mike Chen', time: '8 hours ago', type: 'user' },
    { id: 5, action: 'Security scan passed', time: '12 hours ago', type: 'system' }
  ]

  return (
    <div className="admin-dashboard">
      {/* Welcome Section */}
      <div className="admin-card mb-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back!</h1>
          <p className="text-lg text-gray-600">Here's what's happening with your admin portal today.</p>
        </div>
        
        {/* Quick Actions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Link to="/admin/companies" className="flex items-center p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl hover:from-blue-600 hover:to-indigo-600 hover:text-white transition-all duration-300 group">
            <Plus className="w-5 h-5 mr-3 text-blue-600 group-hover:text-white" />
            <span className="font-semibold">Add Company</span>
          </Link>
          <Link to="/admin/users" className="flex items-center p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl hover:from-green-600 hover:to-emerald-600 hover:text-white transition-all duration-300 group">
            <Users className="w-5 h-5 mr-3 text-green-600 group-hover:text-white" />
            <span className="font-semibold">Create User</span>
          </Link>
          <Link to="/admin/analytics" className="flex items-center p-4 bg-gradient-to-r from-purple-50 to-violet-50 rounded-xl hover:from-purple-600 hover:to-violet-600 hover:text-white transition-all duration-300 group">
            <Activity className="w-5 h-5 mr-3 text-purple-600 group-hover:text-white" />
            <span className="font-semibold">View Analytics</span>
          </Link>
          <Link to="/admin/plans" className="flex items-center p-4 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl hover:from-orange-600 hover:to-amber-600 hover:text-white transition-all duration-300 group">
            <Calendar className="w-5 h-5 mr-3 text-orange-600 group-hover:text-white" />
            <span className="font-semibold">Manage Plans</span>
          </Link>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <div key={stat.name} className="admin-stat-card">
            <div className="flex items-center justify-between">
              <div className={`admin-stat-icon w-12 h-12 rounded-xl flex items-center justify-center ${
                stat.color === 'blue' ? 'bg-blue-100 text-blue-600' :
                stat.color === 'green' ? 'bg-green-100 text-green-600' :
                stat.color === 'purple' ? 'bg-purple-100 text-purple-600' :
                'bg-orange-100 text-orange-600'
              }`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                <div className="text-sm text-gray-600 font-medium">{stat.name}</div>
                <div className="text-xs text-green-600 font-semibold">{stat.change}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activities */}
        <div className="lg:col-span-2 admin-card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Recent Activities</h2>
            <Link to="/admin/analytics" className="text-blue-600 hover:text-blue-700 flex items-center gap-1 text-sm font-medium">
              View All
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-3">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="flex items-center py-3 px-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className={`w-2 h-2 rounded-full mr-4 flex-shrink-0 ${
                  activity.type === 'company' ? 'bg-blue-500' :
                  activity.type === 'user' ? 'bg-green-500' :
                  'bg-orange-500'
                }`} />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900 text-sm">{activity.action}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    {activity.company || activity.user || 'System Operation'}
                  </div>
                </div>
                <div className="text-xs text-gray-400 flex-shrink-0 ml-2">{activity.time}</div>
              </div>
            ))}
          </div>
        </div>

        {/* System Overview */}
        <div className="admin-card">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">System Overview</h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="font-medium text-gray-900 text-sm">Server Status</span>
              </div>
              <span className="text-green-600 font-semibold text-sm">Online</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="font-medium text-gray-900 text-sm">Database</span>
              </div>
              <span className="text-blue-600 font-semibold text-sm">Connected</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                <span className="font-medium text-gray-900 text-sm">API Health</span>
              </div>
              <span className="text-purple-600 font-semibold text-sm">Healthy</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Activity className="w-4 h-4 text-orange-600" />
                <span className="font-medium text-gray-900 text-sm">Active Users</span>
              </div>
              <span className="text-orange-600 font-semibold text-sm">23</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}