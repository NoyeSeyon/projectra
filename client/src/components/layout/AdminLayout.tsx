import React from 'react'
import { useLocation } from 'react-router-dom'
import AdminHeader from './AdminHeader'
import AdminSidebar from './AdminSidebar'
import { Toaster } from '../../lib/toast'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  
  return (
    <div className="admin-shell">
      <AdminHeader />
      <div className="admin-main">
        <AdminSidebar />
        <main className="admin-content">
          {children}
        </main>
      </div>
      <Toaster position="top-right" />
    </div>
  )
}
