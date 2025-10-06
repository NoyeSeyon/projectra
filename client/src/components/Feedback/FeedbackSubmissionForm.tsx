import React, { useState } from 'react'
import { feedbackService } from '@/services/feedbackService'
import Button from '@/components/common/Button'
import Input from '@/components/common/Input'
import { 
  MessageSquare, 
  Bug, 
  Star, 
  Zap, 
  Palette, 
  Rocket, 
  Send,
  AlertCircle,
  CheckCircle
} from 'lucide-react'

export default function FeedbackSubmissionForm({ onClose }: { onClose?: () => void }) {
  const [formData, setFormData] = useState({
    title: '',
    feedbackText: '',
    feedbackType: 'general',
    priority: 'medium',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const types = [
    { value: 'bug', label: 'Bug Report', icon: Bug, color: 'text-red-600', bg: 'bg-red-100' },
    { value: 'feature_request', label: 'Feature Request', icon: Star, color: 'text-yellow-600', bg: 'bg-yellow-100' },
    { value: 'improvement', label: 'Improvement', icon: Zap, color: 'text-blue-600', bg: 'bg-blue-100' },
    { value: 'ui_issue', label: 'UI Issue', icon: Palette, color: 'text-purple-600', bg: 'bg-purple-100' },
    { value: 'performance', label: 'Performance', icon: Rocket, color: 'text-green-600', bg: 'bg-green-100' },
    { value: 'general', label: 'General', icon: MessageSquare, color: 'text-gray-600', bg: 'bg-gray-100' },
  ] as const

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await feedbackService.submitFeedback(formData)
      alert('Feedback submitted successfully')
      setFormData({ title: '', feedbackText: '', feedbackType: 'general', priority: 'medium' })
      onClose?.()
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || 'Failed to submit feedback')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <MessageSquare className="h-8 w-8 text-blue-600" />
            Submit Feedback
          </h1>
          <p className="text-gray-600 mt-2">
            Report bugs, request features, or suggest improvements.
          </p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <form onSubmit={onSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                maxLength={100}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Brief description of your feedback"
              />
            </div>

            {/* Feedback Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Feedback Type
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {types.map(t => {
                  const Icon = t.icon
                  const isSelected = formData.feedbackType === t.value
                  return (
                    <label
                      key={t.value}
                      className={`relative flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        isSelected
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="feedbackType"
                        checked={isSelected}
                        onChange={() => setFormData({ ...formData, feedbackType: t.value })}
                        className="sr-only"
                      />
                      <div className={`h-8 w-8 ${t.bg} rounded-lg flex items-center justify-center`}>
                        <Icon className={`h-4 w-4 ${t.color}`} />
                      </div>
                      <span className="text-sm font-medium text-gray-900">{t.label}</span>
                    </label>
                  )
                })}
              </div>
            </div>

            {/* Priority */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Priority
              </label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                rows={6}
                value={formData.feedbackText}
                onChange={(e) => setFormData({ ...formData, feedbackText: e.target.value })}
                required
                maxLength={2000}
                placeholder="Describe the issue or your suggestion in detail..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
              <div className="flex justify-between items-center mt-2">
                <p className="text-sm text-gray-500">
                  {formData.feedbackText.length}/2000 characters
                </p>
                {formData.feedbackText.length > 1800 && (
                  <p className="text-sm text-orange-600">
                    {2000 - formData.feedbackText.length} characters remaining
                  </p>
                )}
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-red-600" />
                  <span className="text-sm font-medium text-red-800">{error}</span>
                </div>
              </div>
            )}

            {/* Submit Buttons */}
            <div className="flex items-center justify-end gap-4 pt-6 border-t border-gray-200">
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={submitting || !formData.title.trim() || !formData.feedbackText.trim()}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                {submitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Submit Feedback
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
