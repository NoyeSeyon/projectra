import React, { useEffect, useState } from 'react'
import { feedbackService } from '@/services/feedbackService'
import { io } from 'socket.io-client'
import { 
  MessageSquare, 
  Bug, 
  Star, 
  Zap, 
  Palette, 
  Rocket, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Calendar,
  Tag,
  Filter
} from 'lucide-react'

const statusColors: Record<string, { bg: string; text: string; icon: any }> = {
  pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: Clock },
  in_progress: { bg: 'bg-blue-100', text: 'text-blue-800', icon: AlertCircle },
  resolved: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
  closed: { bg: 'bg-gray-100', text: 'text-gray-800', icon: XCircle },
  rejected: { bg: 'bg-red-100', text: 'text-red-800', icon: XCircle },
}

const typeIcons: Record<string, { icon: any; color: string; bg: string }> = {
  bug: { icon: Bug, color: 'text-red-600', bg: 'bg-red-100' },
  feature_request: { icon: Star, color: 'text-yellow-600', bg: 'bg-yellow-100' },
  improvement: { icon: Zap, color: 'text-blue-600', bg: 'bg-blue-100' },
  ui_issue: { icon: Palette, color: 'text-purple-600', bg: 'bg-purple-100' },
  performance: { icon: Rocket, color: 'text-green-600', bg: 'bg-green-100' },
  general: { icon: MessageSquare, color: 'text-gray-600', bg: 'bg-gray-100' },
}

export default function UserFeedbackDashboard() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'pending' | 'in_progress' | 'resolved'>('all')

  useEffect(() => {
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStatus])

  useEffect(() => {
    const socket = io()
    const onUpdate = () => fetchData()
    socket.on('feedback:new', onUpdate)
    socket.on('feedback:updated', onUpdate)
    return () => {
      socket.off('feedback:new', onUpdate)
      socket.off('feedback:updated', onUpdate)
      socket.close()
    }
  }, [])

  async function fetchData() {
    setLoading(true)
    try {
      const res = await feedbackService.getUserFeedback(1, selectedStatus === 'all' ? undefined : selectedStatus)
      setItems(res.feedback || [])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading your feedback...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <MessageSquare className="h-8 w-8 text-blue-600" />
            My Feedback
          </h1>
          <p className="text-gray-600 mt-2">
            Track and manage your submitted feedback
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Filter className="h-5 w-5 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">Filter by status:</span>
            </div>
            <div className="flex items-center gap-2">
              {(['all', 'pending', 'in_progress', 'resolved'] as const).map(s => {
                const isActive = selectedStatus === s
                return (
                  <button
                    key={s}
                    onClick={() => setSelectedStatus(s)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {s.replace('_', ' ')}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Feedback Cards */}
        <div className="space-y-6">
          {items.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
              <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No feedback found</h3>
              <p className="text-gray-600">You haven't submitted any feedback yet.</p>
            </div>
          ) : (
            items.map((it) => {
              const typeInfo = typeIcons[it.feedbackType] || typeIcons.general
              const statusInfo = statusColors[it.status] || statusColors.pending
              const StatusIcon = statusInfo.icon
              const TypeIcon = typeInfo.icon

              return (
                <div key={it._id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-4">
                      <div className={`h-12 w-12 ${typeInfo.bg} rounded-lg flex items-center justify-center`}>
                        <TypeIcon className={`h-6 w-6 ${typeInfo.color}`} />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">{it.title}</h3>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Tag className="h-4 w-4" />
                            <span className="capitalize">{String(it.feedbackType).replace('_', ' ')}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="font-medium">Priority:</span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              it.priority === 'critical' ? 'bg-red-100 text-red-800' :
                              it.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                              it.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-green-100 text-green-800'
                            }`}>
                              {it.priority}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span>{new Date(it.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${statusInfo.bg} ${statusInfo.text}`}>
                      <StatusIcon className="h-4 w-4" />
                      <span className="capitalize">{String(it.status).replace('_', ' ')}</span>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="mb-4">
                    <p className="text-gray-700 leading-relaxed">{it.feedbackText}</p>
                  </div>

                  {/* Admin Response */}
                  {it.reply && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                        <span className="text-sm font-semibold text-green-800">Admin Response</span>
                      </div>
                      <p className="text-green-700 mb-2">{it.reply}</p>
                      {it.resolvedAt && (
                        <p className="text-xs text-green-600">
                          Resolved on {new Date(it.resolvedAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
