import React from 'react'
import { useLocation } from 'react-router-dom'
import ContributorHeader from './ContributorHeader'
import ContributorSidebar from './ContributorSidebar'
import { Toaster } from '../../lib/toast'

export default function ContributorLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  
  return (
    <div className="contributor-shell">
      <ContributorHeader />
      <div className="contributor-main">
        <ContributorSidebar />
        <main className="contributor-content">
          {children}
        </main>
      </div>
      <Toaster position="top-right" />
    </div>
  )
}
