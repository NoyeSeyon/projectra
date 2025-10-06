import React from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './state/AuthContext'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Home from './pages/dashboard/Home'
import MembersPage from './pages/members/MembersPage'
import ProjectsPage from './pages/projects/ProjectsPage'
import BoardPage from './pages/projects/BoardPage'
import TasksPage from './pages/tasks/TasksPage'
import AdminPage from './pages/admin/AdminPage'
import AdminDashboard from './pages/admin/AdminDashboard'
import CompaniesPage from './pages/admin/CompaniesPage'
import UserManagementPage from './pages/admin/UserManagementPage'
import ProjectManagersPage from './pages/admin/ProjectManagersPage'
import EmployeesPage from './pages/admin/EmployeesPage'
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage'
import PlansPage from './pages/admin/PlansPage'
import FeedbackIssuesPage from './pages/admin/FeedbackIssuesPage'
import ProfilePage from './pages/profile/ProfilePage'
import AppLayout from './components/layout/AppLayout'
import AdminLayout from './components/layout/AdminLayout'
import ProjectManagerLayout from './components/layout/ProjectManagerLayout'
import ContributorLayout from './components/layout/ContributorLayout'
import ContributorDashboard from './pages/contributor/ContributorDashboard'
import ContributorProjects from './pages/contributor/ContributorProjects'
import ContributorTasks from './pages/contributor/ContributorTasks'
import ContributorTimesheet from './pages/contributor/ContributorTimesheet'
import ContributorKPIs from './pages/contributor/ContributorKPIs'
import ContributorSchedule from './pages/contributor/ContributorSchedule'
import ContributorTeam from './pages/contributor/ContributorTeam'
import ContributorAnalytics from './pages/contributor/ContributorAnalytics'
import ContributorProfile from './pages/contributor/ContributorProfile'
import CompaniesNetworkPage from './pages/network/CompaniesNetworkPage'
import PerformanceAnalyticsPage from './pages/analytics/PerformanceAnalyticsPage'
import FeedbackSubmissionForm from './components/Feedback/FeedbackSubmissionForm'
import UserFeedbackDashboard from './components/Feedback/UserFeedbackDashboard'
import AdminFeedbackDashboard from './components/Feedback/AdminFeedbackDashboard'
import PMProjectPage from './pages/projects/PMProjectPage'
// import AIFloatingButton from './components/AIAssistant/AIFloatingButton'

function Protected({ children }: { children: React.ReactNode }) {
  const { token } = useAuth()
  const loc = useLocation()
  if (!token) return <Navigate to="/login" state={{ from: loc }} replace />
  return <>{children}</>
}

// Component to conditionally render AI button only on authenticated pages
function ConditionalAIButton() {
  const { token } = useAuth()
  const location = useLocation()
  
  // Don't show on login/register pages
  const hiddenRoutes = ['/login', '/register']
  const shouldHide = hiddenRoutes.includes(location.pathname)
  
  // Only show if user is authenticated and not on hidden routes
  if (!token || shouldHide) {
    return null
  }
  
  return null
}

export default function App() {
  return (
    <AuthProvider>
      <div className="app">
        {/* All your existing routes */}
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/"
            element={
              <Protected>
                <ProjectManagerLayout>
                  <Home />
                </ProjectManagerLayout>
              </Protected>
            }
          />
          <Route
            path="/members"
            element={
              <Protected>
                <ProjectManagerLayout>
                  <MembersPage />
                </ProjectManagerLayout>
              </Protected>
            }
          />
          <Route
            path="/projects"
            element={
              <Protected>
                <ProjectManagerLayout>
                  <ProjectsPage />
                </ProjectManagerLayout>
              </Protected>
            }
          />
          <Route
            path="/pm/projects/:projectId"
            element={
              <Protected>
                <ProjectManagerLayout>
                  <PMProjectPage />
                </ProjectManagerLayout>
              </Protected>
            }
          />
          <Route
            path="/projects/board"
            element={
              <Protected>
                <ProjectManagerLayout>
                  <BoardPage />
                </ProjectManagerLayout>
              </Protected>
            }
          />
          <Route
            path="/tasks"
            element={
              <Protected>
                <ProjectManagerLayout>
                  <TasksPage />
                </ProjectManagerLayout>
              </Protected>
            }
          />
          <Route
            path="/admin"
            element={
              <Protected>
                <AdminLayout>
                  <AdminDashboard />
                </AdminLayout>
              </Protected>
            }
          />
          <Route
            path="/admin/companies"
            element={
              <Protected>
                <AdminLayout>
                  <CompaniesPage />
                </AdminLayout>
              </Protected>
            }
          />
          <Route
            path="/admin/users"
            element={
              <Protected>
                <AdminLayout>
                  <UserManagementPage />
                </AdminLayout>
              </Protected>
            }
          />
          <Route
            path="/admin/project-managers"
            element={
              <Protected>
                <AdminLayout>
                  <ProjectManagersPage />
                </AdminLayout>
              </Protected>
            }
          />
          <Route
            path="/admin/employees"
            element={
              <Protected>
                <AdminLayout>
                  <EmployeesPage />
                </AdminLayout>
              </Protected>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <Protected>
                <AdminLayout>
                  <AdminAnalyticsPage />
                </AdminLayout>
              </Protected>
            }
          />
              <Route 
                path="/admin/plans"
                element={
                  <Protected>
                    <AdminLayout>
                      <PlansPage />
                    </AdminLayout>
                    </Protected>
                  }
                />
              <Route 
                path="/admin/feedback-issues"
                element={
                  <Protected>
                    <AdminLayout>
                      <FeedbackIssuesPage />
                    </AdminLayout>
                  </Protected>
                }
              />
          <Route
            path="/admin/legacy/*"
            element={
              <Protected>
                <AppLayout>
                  <AdminPage />
                </AppLayout>
              </Protected>
            }
          />
          <Route
            path="/profile"
            element={
              <Protected>
                <ProjectManagerLayout>
                  <ProfilePage />
                </ProjectManagerLayout>
              </Protected>
            }
          />
          <Route
            path="/network"
            element={
              <Protected>
                <ProjectManagerLayout>
                  <CompaniesNetworkPage />
                </ProjectManagerLayout>
              </Protected>
            }
          />
          <Route
            path="/analytics"
            element={
              <Protected>
                <ProjectManagerLayout>
                  <PerformanceAnalyticsPage />
                </ProjectManagerLayout>
              </Protected>
            }
          />
          <Route
            path="/performance"
            element={
              <Protected>
                <ProjectManagerLayout>
                  <PerformanceAnalyticsPage />
                </ProjectManagerLayout>
              </Protected>
            }
          />
          <Route
            path="/feedback/submit"
            element={
              <Protected>
                <ProjectManagerLayout>
                  <FeedbackSubmissionForm />
                </ProjectManagerLayout>
              </Protected>
            }
          />
          <Route
            path="/feedback/my-feedback"
            element={
              <Protected>
                <ProjectManagerLayout>
                  <UserFeedbackDashboard />
                </ProjectManagerLayout>
              </Protected>
            }
          />
          <Route
            path="/feedback/manage"
            element={
              <Protected>
                <ProjectManagerLayout>
                  <AdminFeedbackDashboard />
                </ProjectManagerLayout>
              </Protected>
            }
          />

          {/* Contributor Portal Routes */}
          <Route
            path="/contributor"
            element={
              <Protected>
                <ContributorLayout>
                  <ContributorDashboard />
                </ContributorLayout>
              </Protected>
            }
          />
          <Route
            path="/contributor/projects"
            element={
              <Protected>
                <ContributorLayout>
                  <ContributorProjects />
                </ContributorLayout>
              </Protected>
            }
          />
          <Route
            path="/contributor/tasks"
            element={
              <Protected>
                <ContributorLayout>
                  <ContributorTasks />
                </ContributorLayout>
              </Protected>
            }
          />
          <Route
            path="/contributor/timesheet"
            element={
              <Protected>
                <ContributorLayout>
                  <ContributorTimesheet />
                </ContributorLayout>
              </Protected>
            }
          />
          <Route
            path="/contributor/kpis"
            element={
              <Protected>
                <ContributorLayout>
                  <ContributorKPIs />
                </ContributorLayout>
              </Protected>
            }
          />
          <Route
            path="/contributor/schedule"
            element={
              <Protected>
                <ContributorLayout>
                  <ContributorSchedule />
                </ContributorLayout>
              </Protected>
            }
          />
          <Route
            path="/contributor/team"
            element={
              <Protected>
                <ContributorLayout>
                  <ContributorTeam />
                </ContributorLayout>
              </Protected>
            }
          />
          <Route
            path="/contributor/analytics"
            element={
              <Protected>
                <ContributorLayout>
                  <ContributorAnalytics />
                </ContributorLayout>
              </Protected>
            }
          />
          <Route
            path="/contributor/profile"
            element={
              <Protected>
                <ContributorLayout>
                  <ContributorProfile />
                </ContributorLayout>
              </Protected>
            }
          />
        </Routes>

        {/* WhatsApp-style AI Floating Button - temporarily disabled */}
        {/* <ConditionalAIButton /> */}
      </div>
    </AuthProvider>
  )
}
