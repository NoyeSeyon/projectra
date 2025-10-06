import React, { useEffect, useState } from 'react'
import { PartnerCompany } from '@/services/networkService'
import { 
  X, 
  Building2, 
  Calendar, 
  DollarSign, 
  Users, 
  Clock, 
  AlertCircle,
  CheckCircle2,
  Handshake,
  Briefcase,
  Target,
  FileText
} from 'lucide-react'

export type CollaborationInput = {
  targetCompanyId: string
  projectId?: string
  requestedSkills?: string[]
  numberOfResources?: number
  duration?: string
  priority?: 'Low' | 'Medium' | 'High' | 'Urgent'
  description?: string
  proposedBudget?: number
  deadline?: string
}

export default function CollaborationRequestModal({ open, target, projects, onClose, onSubmit }: { open: boolean, target: PartnerCompany | null, projects: { _id: string, name: string }[], onClose: () => void, onSubmit: (input: CollaborationInput) => Promise<void> | void }) {
  const [form, setForm] = useState<CollaborationInput>({ targetCompanyId: '' })
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (open && target) {
      setForm({ 
        targetCompanyId: target._id, 
        priority: 'Medium',
        numberOfResources: 1,
        duration: '3 months'
      })
      setError(null)
    }
  }, [open, target])

  if (!open || !target) return null

  function set<K extends keyof CollaborationInput>(key: K, value: any) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    
    try {
      await onSubmit(form)
      onClose()
    } catch (e: any) {
      setError(e?.message || 'Failed to send collaboration request')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl max-h-[95vh] overflow-hidden border border-gray-100">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-800 via-blue-800 to-indigo-900 p-8 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-indigo-600/20"></div>
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/20">
                <Handshake className="h-8 w-8 text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-bold mb-2">Request Collaboration</h2>
                <p className="text-blue-100 text-lg">Send collaboration request to <span className="font-semibold text-white">{target.companyName}</span></p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-3 hover:bg-white/10 rounded-xl transition-all duration-200 border border-white/20 hover:border-white/40"
              aria-label="Close"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-8 max-h-[calc(95vh-200px)] overflow-y-auto bg-gray-50/50">
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 rounded-lg p-4 mb-8 shadow-sm">
              <div className="flex items-center gap-3">
                <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
                <span className="text-red-800 font-medium">{error}</span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {/* Left Column */}
            <div className="space-y-8">
              {/* Project Selection */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
                <label className="block text-sm font-bold text-gray-800 mb-4 uppercase tracking-wide">
                  <Briefcase className="h-5 w-5 inline mr-2 text-blue-600" />
                  Select Project
                </label>
                <select 
                  value={form.projectId || ''} 
                  onChange={e => set('projectId', e.target.value)}
                  className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 font-medium bg-white transition-all duration-200 hover:border-gray-300"
                  required
                >
                  <option value="">Choose a project to collaborate on...</option>
                  {projects.map(p => (
                    <option key={p._id} value={p._id}>{p.name}</option>
                  ))}
                </select>
              </div>

              {/* Skills Required */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
                <label className="block text-sm font-bold text-gray-800 mb-4 uppercase tracking-wide">
                  <Target className="h-5 w-5 inline mr-2 text-green-600" />
                  Required Skills
                </label>
                <input 
                  value={(form.requestedSkills || []).join(', ')} 
                  onChange={e => set('requestedSkills', e.target.value.split(',').map((s: string) => s.trim()).filter(Boolean))} 
                  placeholder="React, Node.js, MongoDB, TypeScript, Docker, AWS"
                  className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-green-500/20 focus:border-green-500 text-gray-900 font-medium bg-white transition-all duration-200 hover:border-gray-300"
                />
                <div className="mt-3 flex items-center gap-2 text-sm text-gray-600">
                  <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                  <span>Separate skills with commas for better matching</span>
                </div>
              </div>

              {/* Resources and Priority */}
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
                  <label className="block text-sm font-bold text-gray-800 mb-4 uppercase tracking-wide">
                    <Users className="h-5 w-5 inline mr-2 text-purple-600" />
                    Resources Needed
                  </label>
                  <input 
                    type="number" 
                    min={1} 
                    max={20}
                    value={form.numberOfResources || 1} 
                    onChange={e => set('numberOfResources', Number(e.target.value))}
                    className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-purple-500/20 focus:border-purple-500 text-gray-900 font-medium bg-white transition-all duration-200 hover:border-gray-300 text-center"
                  />
                </div>
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
                  <label className="block text-sm font-bold text-gray-800 mb-4 uppercase tracking-wide">
                    <AlertCircle className="h-5 w-5 inline mr-2 text-orange-600" />
                    Priority Level
                  </label>
                  <select 
                    value={form.priority || 'Medium'} 
                    onChange={e => set('priority', e.target.value)}
                    className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-orange-500/20 focus:border-orange-500 text-gray-900 font-medium bg-white transition-all duration-200 hover:border-gray-300"
                  >
                    <option value="Low">🟢 Low Priority</option>
                    <option value="Medium">🟡 Medium Priority</option>
                    <option value="High">🟠 High Priority</option>
                    <option value="Urgent">🔴 Urgent</option>
                  </select>
                </div>
              </div>

              {/* Duration */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
                <label className="block text-sm font-bold text-gray-800 mb-4 uppercase tracking-wide">
                  <Clock className="h-5 w-5 inline mr-2 text-indigo-600" />
                  Project Duration
                </label>
                <input 
                  value={form.duration || ''} 
                  onChange={e => set('duration', e.target.value)} 
                  placeholder="3 months, 6 weeks, 2 months, 1 year"
                  className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 text-gray-900 font-medium bg-white transition-all duration-200 hover:border-gray-300"
                />
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-8">
              {/* Budget */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
                <label className="block text-sm font-bold text-gray-800 mb-4 uppercase tracking-wide">
                  <DollarSign className="h-5 w-5 inline mr-2 text-emerald-600" />
                  Proposed Budget
                  <span className="text-sm font-normal text-gray-500 ml-2">(Optional)</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-bold">$</span>
                  <input 
                    type="number" 
                    min={0} 
                    step={100}
                    value={form.proposedBudget ?? ''} 
                    onChange={e => set('proposedBudget', Number(e.target.value))} 
                    placeholder="50000"
                    className="w-full pl-8 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 text-gray-900 font-medium bg-white transition-all duration-200 hover:border-gray-300"
                  />
                </div>
                <div className="mt-3 flex items-center gap-2 text-sm text-gray-600">
                  <div className="h-2 w-2 bg-emerald-500 rounded-full"></div>
                  <span>Enter amount in USD for better negotiation</span>
                </div>
              </div>

              {/* Deadline */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
                <label className="block text-sm font-bold text-gray-800 mb-4 uppercase tracking-wide">
                  <Calendar className="h-5 w-5 inline mr-2 text-rose-600" />
                  Project Deadline
                </label>
                <input 
                  type="date" 
                  value={form.deadline || ''} 
                  onChange={e => set('deadline', e.target.value)}
                  className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-rose-500/20 focus:border-rose-500 text-gray-900 font-medium bg-white transition-all duration-200 hover:border-gray-300"
                />
              </div>

              {/* Description */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
                <label className="block text-sm font-bold text-gray-800 mb-4 uppercase tracking-wide">
                  <FileText className="h-5 w-5 inline mr-2 text-teal-600" />
                  Project Description
                </label>
                <textarea 
                  rows={8} 
                  value={form.description || ''} 
                  onChange={e => set('description', e.target.value)} 
                  placeholder="Describe the project requirements, goals, timeline, and what you expect from the collaboration. Include any specific technologies, methodologies, or deliverables needed..."
                  className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-teal-500/20 focus:border-teal-500 text-gray-900 font-medium bg-white transition-all duration-200 hover:border-gray-300 resize-none"
                />
                <div className="mt-3 flex items-center gap-2 text-sm text-gray-600">
                  <div className="h-2 w-2 bg-teal-500 rounded-full"></div>
                  <span>Detailed description helps companies understand your needs better</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-8 mt-8 border-t-2 border-gray-200">
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              <span>All information will be shared securely with the selected company</span>
            </div>
            <div className="flex items-center gap-4">
              <button 
                type="button" 
                onClick={onClose}
                className="px-8 py-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-all duration-200 border-2 border-gray-200 hover:border-gray-300"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={submitting || !form.projectId}
                className="px-10 py-4 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold rounded-xl transition-all duration-200 flex items-center gap-3 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none"
              >
                {submitting ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Sending Request...
                  </>
                ) : (
                  <>
                    <Handshake className="h-5 w-5" />
                    Send Collaboration Request
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}