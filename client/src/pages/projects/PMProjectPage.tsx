import React from 'react'
import { useParams } from 'react-router-dom'
import ProjectManagerDashboard from '../../components/ProjectManager/ProjectManagerDashboard'

export default function PMProjectPage() {
  const { projectId } = useParams()
  if (!projectId) return <div className="card">Missing projectId</div>
  return (
    <div className="grid">
      <div className="col-12">
        <div className="card" style={{ padding: 0 }}>
          <ProjectManagerDashboard projectId={projectId} />
        </div>
      </div>
    </div>
  )
} 