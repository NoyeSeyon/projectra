import React from 'react'
import { useLocation } from 'react-router-dom'
import ProjectManagerHeader from './ProjectManagerHeader'
import ProjectManagerSidebar from './ProjectManagerSidebar'
import { Toaster } from '../../lib/toast'

export default function ProjectManagerLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  
  return (
    <div className="pm-shell">
      <ProjectManagerHeader />
      <div className="pm-main">
        <ProjectManagerSidebar />
        <main className="pm-content">
          {children}
        </main>
      </div>
      <Toaster position="top-right" />
    </div>
  )
}
