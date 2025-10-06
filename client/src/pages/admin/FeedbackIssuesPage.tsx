import React, { useEffect, useState } from 'react'
import { 
  MessageSquare, 
  Bug, 
  Tabs,
  BarChart3,
  TrendingUp,
  Activity,
  AlertTriangle,
  CheckCircle
} from 'lucide-react'
import FeedbackManagementPage from './FeedbackManagementPage'
import IssuesManagementPage from './IssuesManagementPage'

export default function FeedbackIssuesPage() {
  const [activeTab, setActiveTab] = useState<'feedback' | 'issues' | 'analytics'>('feedback')

  return (
    <div className="admin-card">
      {/* Header */}
      <div className="admin-feedback-issues-header" style={{ marginBottom: '2rem' }}>
        <div className="admin-feedback-issues-title">
          <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '2rem', fontWeight: '700', color: '#1e293b' }}>Feedback & Issues Management</h1>
          <p style={{ margin: '0', color: '#64748b' }}>Comprehensive management system for user feedback and issue tracking</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="admin-feedback-issues-tabs" style={{ marginBottom: '2rem' }}>
        <div className="admin-tabs-nav" style={{ display: 'flex', gap: '0.5rem', background: '#f8fafc', padding: '0.5rem', borderRadius: '12px' }}>
          {[
            { id: 'feedback', label: 'Feedback', icon: <MessageSquare className="w-4 h-4" /> },
            { id: 'issues', label: 'Issues', icon: <Bug className="w-4 h-4" /> },
            { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                padding: '0.75rem 1.5rem',
                border: 'none',
                borderRadius: '8px',
                background: activeTab === tab.id ? '#3b82f6' : 'transparent',
                color: activeTab === tab.id ? 'white' : '#64748b',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontWeight: '500',
                transition: 'all 200ms ease'
              }}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="admin-feedback-issues-content">
        {activeTab === 'feedback' && <FeedbackManagementPage />}
        {activeTab === 'issues' && <IssuesManagementPage />}
        {activeTab === 'analytics' && <FeedbackIssuesAnalytics />}
      </div>
    </div>
  )
}

// Analytics Component
function FeedbackIssuesAnalytics() {
  return (
    <div style={{ padding: '20px' }}>
      <h2 style={{ marginBottom: '20px', fontSize: '1.5rem', fontWeight: '600', color: '#1f2937' }}>Analytics Dashboard</h2>
      
      {/* Quick Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={{ width: '40px', height: '40px', background: '#10b981', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <TrendingUp className="w-5 h-5" style={{ color: 'white' }} />
            </div>
            <div>
              <h3 style={{ margin: '0', fontSize: '1rem', fontWeight: '600', color: '#1f2937' }}>Response Time</h3>
              <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#10b981' }}>2.3 hours</div>
            </div>
          </div>
          <p style={{ margin: '0', fontSize: '0.875rem', color: '#6b7280' }}>Average resolution time</p>
        </div>

        <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={{ width: '40px', height: '40px', background: '#3b82f6', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Activity className="w-5 h-5" style={{ color: 'white' }} />
            </div>
            <div>
              <h3 style={{ margin: '0', fontSize: '1rem', fontWeight: '600', color: '#1f2937' }}>Resolution Rate</h3>
              <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#3b82f6' }}>87%</div>
            </div>
          </div>
          <p style={{ margin: '0', fontSize: '0.875rem', color: '#6b7280' }}>Issues resolved successfully</p>
        </div>

        <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={{ width: '40px', height: '40px', background: '#f59e0b', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <AlertTriangle className="w-5 h-5" style={{ color: 'white' }} />
            </div>
            <div>
              <h3 style={{ margin: '0', fontSize: '1rem', fontWeight: '600', color: '#1f2937' }}>Critical Issues</h3>
              <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#f59e0b' }}>5</div>
            </div>
          </div>
          <p style={{ margin: '0', fontSize: '0.875rem', color: '#6b7280' }}>Requiring immediate attention</p>
        </div>

        <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={{ width: '40px', height: '40px', background: '#8b5cf6', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle className="w-5 h-5" style={{ color: 'white' }} />
            </div>
            <div>
              <h3 style={{ margin: '0', fontSize: '1rem', fontWeight: '600', color: '#1f2937' }}>Satisfaction</h3>
              <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#8b5cf6' }}>4.2/5</div>
            </div>
          </div>
          <p style={{ margin: '0', fontSize: '0.875rem', color: '#6b7280' }}>User satisfaction score</p>
        </div>
      </div>

      {/* Summary */}
      <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
        <h3 style={{ margin: '0 0 12px 0', fontSize: '1.25rem', fontWeight: '600', color: '#1f2937' }}>Summary</h3>
        <p style={{ margin: '0', color: '#6b7280', lineHeight: '1.6' }}>
          This analytics dashboard provides comprehensive insights into feedback and issue management. 
          The data shows healthy response times and high resolution rates, indicating an efficient support process.
        </p>
      </div>
    </div>
  )
}
