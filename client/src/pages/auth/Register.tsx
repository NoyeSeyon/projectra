import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Eye, EyeOff, Mail, Lock, User, Briefcase, Zap, AlertCircle } from 'lucide-react'
import { api, getErrorMessage } from '../../services/api'
import { useAuth } from '../../state/AuthContext'
import { getRoleBasedRedirectPath } from '../../utils/roleRouting'

export default function Register() {
  const { login } = useAuth()
  const nav = useNavigate()
  const loc = useLocation() as any
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [jobRole, setJobRole] = useState('SE')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const validateForm = () => {
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return false
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long')
      return false
    }
    return true
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    
    if (!validateForm()) {
      setLoading(false)
      return
    }
    
    try {
      const { data } = await api.post('/auth/register', { firstName, lastName, email, password, jobRole })
      login(data.accessToken, data.user)
      
      // Role-based redirect using utility function
      const redirectPath = getRoleBasedRedirectPath(data.user)
      
      // Use intended destination if available, otherwise use role-based redirect
      const to = loc.state?.from?.pathname || redirectPath
      nav(to, { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      {/* Background Gradient */}
      <div className="login-background">
        <div className="login-gradient"></div>
        <div className="login-pattern"></div>
      </div>

      {/* Register Form */}
      <div className="login-form-wrapper">
        <div className="login-form">
          {/* Header */}
          <div className="login-header">
            <div className="login-logo">
              <div className="login-logo-icon">
                <Zap className="w-8 h-8" />
              </div>
              <span className="login-logo-text">PJ ProJectra</span>
            </div>
            <h1 className="login-title">Create Account</h1>
            <p className="login-subtitle">Join us and start managing your projects</p>
          </div>

          {/* Form */}
          <form onSubmit={onSubmit} className="login-fields">
            {/* Name Fields */}
            <div className="login-field-row">
              <div className="login-field">
                <label htmlFor="firstName" className="login-label">
                  <User className="login-label-icon" />
                  First Name
                </label>
                <input
                  id="firstName"
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="login-input"
                  placeholder="Enter your first name"
                  required
                />
              </div>
              <div className="login-field">
                <label htmlFor="lastName" className="login-label">
                  <User className="login-label-icon" />
                  Last Name
                </label>
                <input
                  id="lastName"
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="login-input"
                  placeholder="Enter your last name"
                  required
                />
              </div>
            </div>

            {/* Email Field */}
            <div className="login-field">
              <label htmlFor="email" className="login-label">
                <Mail className="login-label-icon" />
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="login-input"
                placeholder="Enter your email"
                required
              />
            </div>

            {/* Password Field */}
            <div className="login-field">
              <label htmlFor="password" className="login-label">
                <Lock className="login-label-icon" />
                Password
              </label>
              <div className="login-password-wrapper">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="login-input"
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="login-password-toggle"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Confirm Password Field */}
            <div className="login-field">
              <label htmlFor="confirmPassword" className="login-label">
                <Lock className="login-label-icon" />
                Confirm Password
              </label>
              <div className="login-password-wrapper">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="login-input"
                  placeholder="Re-enter your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="login-password-toggle"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Job Role Field */}
            <div className="login-field">
              <label htmlFor="jobRole" className="login-label">
                <Briefcase className="login-label-icon" />
                Job Role
              </label>
              <select
                id="jobRole"
                value={jobRole}
                onChange={(e) => setJobRole(e.target.value)}
                className="login-input"
                required
              >
                <option value="SE">Software Engineer</option>
                <option value="QA">Quality Assurance</option>
                <option value="UI/UX">UI/UX Designer</option>
                <option value="OPS">Operations</option>
              </select>
            </div>

            {/* Error Message */}
            {error && (
              <div className="login-error">
                <AlertCircle className="w-5 h-5" />
                <span>{error}</span>
              </div>
            )}

            {/* Register Button */}
            <button
              type="submit"
              disabled={loading}
              className={`login-button ${loading ? 'loading' : ''}`}
            >
              {loading ? (
                <>
                  <div className="login-spinner"></div>
                  Creating Account...
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="login-footer">
            <p className="login-register-text">
              Already have an account? 
              <Link to="/login" className="login-register-link">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
