/**
 * Role-based routing utilities
 * Handles navigation logic based on user roles and job roles
 */

export interface User {
  role: 'Admin' | 'ProjectManager' | 'Contributor'
  jobRole?: 'SE' | 'QA' | 'UI/UX' | 'OPS' | 'ProjectManager' | 'Project Manager'
}

/**
 * Get the appropriate redirect path based on user role and job role
 * @param user - User object with role and jobRole
 * @returns The redirect path for the user
 */
export const getRoleBasedRedirectPath = (user: User): string => {
  // Primary role-based routing
  if (user.role === 'Admin') {
    return '/admin'
  } else if (user.role === 'ProjectManager') {
    return '/' // Project Managers go to dashboard
  } else if (user.role === 'Contributor') {
    return '/contributor' // Contributors go to contributor portal
  }
  
  // Fallback: Check job role for additional contributor types
  if (user.jobRole && ['SE', 'QA', 'UI/UX', 'OPS'].includes(user.jobRole)) {
    return '/contributor' // Job roles that are contributors
  }
  
  // Default fallback
  return '/'
}

/**
 * Check if user is a contributor (either by role or job role)
 * @param user - User object with role and jobRole
 * @returns True if user is a contributor
 */
export const isContributor = (user: User): boolean => {
  return user.role === 'Contributor' || 
         (user.jobRole && ['SE', 'QA', 'UI/UX', 'OPS'].includes(user.jobRole))
}

/**
 * Check if user is an admin
 * @param user - User object with role and jobRole
 * @returns True if user is an admin
 */
export const isAdmin = (user: User): boolean => {
  return user.role === 'Admin'
}

/**
 * Check if user is a project manager
 * @param user - User object with role and jobRole
 * @returns True if user is a project manager
 */
export const isProjectManager = (user: User): boolean => {
  return user.role === 'ProjectManager' || 
         user.jobRole === 'ProjectManager' || 
         user.jobRole === 'Project Manager'
}

/**
 * Get user's primary portal based on role
 * @param user - User object with role and jobRole
 * @returns The primary portal name
 */
export const getUserPortal = (user: User): string => {
  if (isAdmin(user)) return 'Admin Portal'
  if (isProjectManager(user)) return 'Project Manager Portal'
  if (isContributor(user)) return 'Contributor Portal'
  return 'Default Portal'
}

/**
 * Check if user has access to a specific route
 * @param user - User object with role and jobRole
 * @param route - The route to check access for
 * @returns True if user has access to the route
 */
export const hasRouteAccess = (user: User, route: string): boolean => {
  // Admin has access to all routes
  if (isAdmin(user)) return true
  
  // Project Manager routes
  if (route.startsWith('/') && !route.startsWith('/admin') && !route.startsWith('/contributor')) {
    return isProjectManager(user) || isAdmin(user)
  }
  
  // Admin routes
  if (route.startsWith('/admin')) {
    return isAdmin(user)
  }
  
  // Contributor routes
  if (route.startsWith('/contributor')) {
    return isContributor(user) || isAdmin(user)
  }
  
  // Default routes (accessible by all authenticated users)
  return true
}
