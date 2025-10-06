import React, { useState, useEffect } from 'react'
import { useAuth } from '../../state/AuthContext'
import { 
  User, 
  Mail,
  Phone,
  MapPin,
  Calendar,
  Briefcase,
  Award,
  Edit,
  Save,
  Camera,
  Bell,
  Shield,
  Globe
} from 'lucide-react'

interface UserProfile {
  id: string
  name: string
  email: string
  phone?: string
  location?: string
  jobRole: string
  department: string
  joinDate: string
  bio?: string
  skills: string[]
  languages: string[]
  timezone: string
  avatar?: string
  notifications: {
    email: boolean
    push: boolean
    sms: boolean
  }
  privacy: {
    profileVisibility: 'public' | 'team' | 'private'
    showEmail: boolean
    showPhone: boolean
  }
}

export default function ContributorProfile() {
  const { user } = useAuth()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [editedProfile, setEditedProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  // Mock data - replace with actual API calls
  useEffect(() => {
    const mockProfile: UserProfile = {
      id: user?.id || '1',
      name: user?.name || 'John Contributor',
      email: user?.email || 'john.contributor@company.com',
      phone: '+1 (555) 123-4567',
      location: 'New York, NY',
      jobRole: user?.jobRole || 'Software Developer',
      department: 'Engineering',
      joinDate: '2023-01-15',
      bio: 'Passionate software developer with expertise in React, Node.js, and modern web technologies. Always eager to learn and contribute to innovative projects.',
      skills: ['React', 'Node.js', 'TypeScript', 'MongoDB', 'AWS', 'Docker'],
      languages: ['English', 'Spanish', 'French'],
      timezone: 'America/New_York',
      notifications: {
        email: true,
        push: true,
        sms: false
      },
      privacy: {
        profileVisibility: 'team',
        showEmail: true,
        showPhone: false
      }
    }
    
    setTimeout(() => {
      setProfile(mockProfile)
      setEditedProfile(mockProfile)
      setLoading(false)
    }, 1000)
  }, [user])

  const handleEdit = () => {
    setIsEditing(true)
    setEditedProfile(profile)
  }

  const handleSave = () => {
    if (editedProfile) {
      setProfile(editedProfile)
      setIsEditing(false)
      // Here you would typically save to the backend
      console.log('Saving profile:', editedProfile)
    }
  }

  const handleCancel = () => {
    setEditedProfile(profile)
    setIsEditing(false)
  }

  const handleInputChange = (field: string, value: any) => {
    if (editedProfile) {
      setEditedProfile({
        ...editedProfile,
        [field]: value
      })
    }
  }

  const handleNestedInputChange = (parent: string, field: string, value: any) => {
    if (editedProfile) {
      setEditedProfile({
        ...editedProfile,
        [parent]: {
          ...editedProfile[parent as keyof UserProfile],
          [field]: value
        }
      })
    }
  }

  const addSkill = (skill: string) => {
    if (skill.trim() && editedProfile) {
      setEditedProfile({
        ...editedProfile,
        skills: [...editedProfile.skills, skill.trim()]
      })
    }
  }

  const removeSkill = (index: number) => {
    if (editedProfile) {
      setEditedProfile({
        ...editedProfile,
        skills: editedProfile.skills.filter((_, i) => i !== index)
      })
    }
  }

  if (loading) {
    return (
      <div className="contributor-profile">
        <div className="contributor-loading">
          <div className="contributor-spinner"></div>
          <p>Loading profile...</p>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="contributor-profile">
        <div className="contributor-empty-state">
          <User className="w-12 h-12" />
          <h3>Profile not found</h3>
          <p>Unable to load your profile information</p>
        </div>
      </div>
    )
  }

  return (
    <div className="contributor-profile">
      <div className="contributor-profile-header">
        <div className="contributor-page-title">
          <h1>My Profile</h1>
          <p>Manage your personal information and preferences</p>
        </div>
        
        <div className="contributor-profile-actions">
          {!isEditing ? (
            <button 
              className="contributor-btn contributor-btn-primary"
              onClick={handleEdit}
            >
              <Edit className="w-4 h-4" />
              Edit Profile
            </button>
          ) : (
            <div className="contributor-edit-actions">
              <button 
                className="contributor-btn contributor-btn-secondary"
                onClick={handleCancel}
              >
                Cancel
              </button>
              <button 
                className="contributor-btn contributor-btn-primary"
                onClick={handleSave}
              >
                <Save className="w-4 h-4" />
                Save Changes
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="contributor-profile-content">
        {/* Profile Header */}
        <div className="contributor-profile-card">
          <div className="contributor-profile-header-card">
            <div className="contributor-profile-avatar-section">
              <div className="contributor-profile-avatar">
                {profile.avatar ? (
                  <img src={profile.avatar} alt={profile.name} />
                ) : (
                  <div className="contributor-avatar-placeholder-large">
                    {profile.name.split(' ').map(n => n[0]).join('')}
                  </div>
                )}
                {isEditing && (
                  <button className="contributor-avatar-edit">
                    <Camera className="w-4 h-4" />
                  </button>
                )}
              </div>
              
              <div className="contributor-profile-basic-info">
                {isEditing ? (
                  <input
                    type="text"
                    value={editedProfile?.name || ''}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="contributor-profile-input"
                  />
                ) : (
                  <h2 className="contributor-profile-name">{profile.name}</h2>
                )}
                
                {isEditing ? (
                  <input
                    type="text"
                    value={editedProfile?.jobRole || ''}
                    onChange={(e) => handleInputChange('jobRole', e.target.value)}
                    className="contributor-profile-input"
                    placeholder="Job Role"
                  />
                ) : (
                  <p className="contributor-profile-job">{profile.jobRole}</p>
                )}
                
                <p className="contributor-profile-department">{profile.department}</p>
              </div>
            </div>

            <div className="contributor-profile-stats">
              <div className="contributor-stat-item">
                <Calendar className="w-4 h-4" />
                <span>Joined {new Date(profile.joinDate).toLocaleDateString()}</span>
              </div>
              <div className="contributor-stat-item">
                <Briefcase className="w-4 h-4" />
                <span>{profile.skills.length} skills</span>
              </div>
              <div className="contributor-stat-item">
                <Globe className="w-4 h-4" />
                <span>{profile.languages.length} languages</span>
              </div>
            </div>
          </div>
        </div>

        {/* Personal Information */}
        <div className="contributor-profile-card">
          <div className="contributor-card-header">
            <h3>Personal Information</h3>
          </div>
          
          <div className="contributor-profile-form">
            <div className="contributor-form-row">
              <div className="contributor-form-group">
                <label>Email</label>
                {isEditing ? (
                  <input
                    type="email"
                    value={editedProfile?.email || ''}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="contributor-form-input"
                  />
                ) : (
                  <div className="contributor-form-display">
                    <Mail className="w-4 h-4" />
                    <span>{profile.email}</span>
                  </div>
                )}
              </div>

              <div className="contributor-form-group">
                <label>Phone</label>
                {isEditing ? (
                  <input
                    type="tel"
                    value={editedProfile?.phone || ''}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="contributor-form-input"
                    placeholder="Phone number"
                  />
                ) : (
                  <div className="contributor-form-display">
                    <Phone className="w-4 h-4" />
                    <span>{profile.phone || 'Not provided'}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="contributor-form-row">
              <div className="contributor-form-group">
                <label>Location</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editedProfile?.location || ''}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    className="contributor-form-input"
                    placeholder="City, Country"
                  />
                ) : (
                  <div className="contributor-form-display">
                    <MapPin className="w-4 h-4" />
                    <span>{profile.location || 'Not provided'}</span>
                  </div>
                )}
              </div>

              <div className="contributor-form-group">
                <label>Timezone</label>
                {isEditing ? (
                  <select
                    value={editedProfile?.timezone || ''}
                    onChange={(e) => handleInputChange('timezone', e.target.value)}
                    className="contributor-form-input"
                  >
                    <option value="America/New_York">Eastern Time</option>
                    <option value="America/Chicago">Central Time</option>
                    <option value="America/Denver">Mountain Time</option>
                    <option value="America/Los_Angeles">Pacific Time</option>
                    <option value="Europe/London">London</option>
                    <option value="Europe/Paris">Paris</option>
                    <option value="Asia/Tokyo">Tokyo</option>
                  </select>
                ) : (
                  <div className="contributor-form-display">
                    <Globe className="w-4 h-4" />
                    <span>{profile.timezone}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="contributor-form-group">
              <label>Bio</label>
              {isEditing ? (
                <textarea
                  value={editedProfile?.bio || ''}
                  onChange={(e) => handleInputChange('bio', e.target.value)}
                  className="contributor-form-input"
                  rows={4}
                  placeholder="Tell us about yourself..."
                />
              ) : (
                <div className="contributor-form-display">
                  <span>{profile.bio || 'No bio provided'}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Skills */}
        <div className="contributor-profile-card">
          <div className="contributor-card-header">
            <h3>Skills</h3>
          </div>
          
          <div className="contributor-skills-section">
            <div className="contributor-skills-list">
              {profile.skills.map((skill, index) => (
                <span key={index} className="contributor-skill-tag">
                  {skill}
                  {isEditing && (
                    <button 
                      className="contributor-skill-remove"
                      onClick={() => removeSkill(index)}
                    >
                      ×
                    </button>
                  )}
                </span>
              ))}
            </div>
            
            {isEditing && (
              <div className="contributor-skill-add">
                <input
                  type="text"
                  placeholder="Add a skill..."
                  className="contributor-skill-input"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      addSkill(e.currentTarget.value)
                      e.currentTarget.value = ''
                    }
                  }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Notifications */}
        <div className="contributor-profile-card">
          <div className="contributor-card-header">
            <h3>Notification Preferences</h3>
          </div>
          
          <div className="contributor-notifications-section">
            <div className="contributor-notification-item">
              <Bell className="w-5 h-5" />
              <div className="contributor-notification-content">
                <h4>Email Notifications</h4>
                <p>Receive notifications via email</p>
              </div>
              <label className="contributor-toggle">
                <input
                  type="checkbox"
                  checked={isEditing ? editedProfile?.notifications.email : profile.notifications.email}
                  onChange={(e) => handleNestedInputChange('notifications', 'email', e.target.checked)}
                  disabled={!isEditing}
                />
                <span className="contributor-toggle-slider"></span>
              </label>
            </div>

            <div className="contributor-notification-item">
              <Bell className="w-5 h-5" />
              <div className="contributor-notification-content">
                <h4>Push Notifications</h4>
                <p>Receive push notifications in browser</p>
              </div>
              <label className="contributor-toggle">
                <input
                  type="checkbox"
                  checked={isEditing ? editedProfile?.notifications.push : profile.notifications.push}
                  onChange={(e) => handleNestedInputChange('notifications', 'push', e.target.checked)}
                  disabled={!isEditing}
                />
                <span className="contributor-toggle-slider"></span>
              </label>
            </div>

            <div className="contributor-notification-item">
              <Phone className="w-5 h-5" />
              <div className="contributor-notification-content">
                <h4>SMS Notifications</h4>
                <p>Receive notifications via SMS</p>
              </div>
              <label className="contributor-toggle">
                <input
                  type="checkbox"
                  checked={isEditing ? editedProfile?.notifications.sms : profile.notifications.sms}
                  onChange={(e) => handleNestedInputChange('notifications', 'sms', e.target.checked)}
                  disabled={!isEditing}
                />
                <span className="contributor-toggle-slider"></span>
              </label>
            </div>
          </div>
        </div>

        {/* Privacy Settings */}
        <div className="contributor-profile-card">
          <div className="contributor-card-header">
            <h3>Privacy Settings</h3>
          </div>
          
          <div className="contributor-privacy-section">
            <div className="contributor-privacy-item">
              <Shield className="w-5 h-5" />
              <div className="contributor-privacy-content">
                <h4>Profile Visibility</h4>
                <p>Who can see your profile</p>
              </div>
              {isEditing ? (
                <select
                  value={editedProfile?.privacy.profileVisibility || 'team'}
                  onChange={(e) => handleNestedInputChange('privacy', 'profileVisibility', e.target.value)}
                  className="contributor-form-input"
                >
                  <option value="public">Public</option>
                  <option value="team">Team Only</option>
                  <option value="private">Private</option>
                </select>
              ) : (
                <span className="contributor-privacy-value">
                  {profile.privacy.profileVisibility}
                </span>
              )}
            </div>

            <div className="contributor-privacy-item">
              <Mail className="w-5 h-5" />
              <div className="contributor-privacy-content">
                <h4>Show Email</h4>
                <p>Display email on your profile</p>
              </div>
              <label className="contributor-toggle">
                <input
                  type="checkbox"
                  checked={isEditing ? editedProfile?.privacy.showEmail : profile.privacy.showEmail}
                  onChange={(e) => handleNestedInputChange('privacy', 'showEmail', e.target.checked)}
                  disabled={!isEditing}
                />
                <span className="contributor-toggle-slider"></span>
              </label>
            </div>

            <div className="contributor-privacy-item">
              <Phone className="w-5 h-5" />
              <div className="contributor-privacy-content">
                <h4>Show Phone</h4>
                <p>Display phone number on your profile</p>
              </div>
              <label className="contributor-toggle">
                <input
                  type="checkbox"
                  checked={isEditing ? editedProfile?.privacy.showPhone : profile.privacy.showPhone}
                  onChange={(e) => handleNestedInputChange('privacy', 'showPhone', e.target.checked)}
                  disabled={!isEditing}
                />
                <span className="contributor-toggle-slider"></span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
