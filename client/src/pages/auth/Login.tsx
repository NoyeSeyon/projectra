import React, { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { Eye, EyeOff, Mail, Lock, Zap, AlertCircle } from 'lucide-react'
import { api, getErrorMessage } from '../../services/api'
import { useAuth } from '../../state/AuthContext'
import { getRoleBasedRedirectPath } from '../../utils/roleRouting'

export default function Login() {
  const { login } = useAuth()
  const nav = useNavigate()
  const loc = useLocation() as any
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const { data } = await api.post('/auth/login', { email, password })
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

      {/* Login Form */}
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
            <h1 className="login-title">Welcome Back!</h1>
            <p className="login-subtitle">Sign in to continue to your account</p>
          </div>

          {/* Form */}
          <form onSubmit={onSubmit} className="login-fields">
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

            {/* Error Message */}
            {error && (
              <div className="login-error">
                <AlertCircle className="w-5 h-5" />
                <span>{error}</span>
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className={`login-button ${loading ? 'loading' : ''}`}
            >
              {loading ? (
                <>
                  <div className="login-spinner"></div>
                  Signing In...
                </>
              ) : (
                'Sign In'
              )}
            </button>

            {/* Forgot Password */}
            <div className="login-forgot">
              <Link to="/forgot-password" className="login-forgot-link">
                Forgot your password?
              </Link>
            </div>
          </form>

          {/* Footer */}
          <div className="login-footer">
            <p className="login-register-text">
              New here? 
              <Link to="/register" className="login-register-link">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}