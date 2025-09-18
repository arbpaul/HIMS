import React, { useContext, useEffect, useState } from 'react'
import { DoctorContext } from '../../context/DoctorContext'
import { AppContext } from '../../context/AppContext'
import { toast } from 'react-toastify'

const DoctorProfile = () => {
  const { dToken, doctorId, backendUrl } = useContext(DoctorContext)
  const { currency } = useContext(AppContext)
  
  const [profileData, setProfileData] = useState(null)
  const [isEdit, setIsEdit] = useState(false)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)
  const [originalData, setOriginalData] = useState(null)

  // Icons
  const icons = {
    profile: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
    edit: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
      </svg>
    ),
    save: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
      </svg>
    ),
    about: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    money: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    calendar: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    location: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    contact: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
      </svg>
    ),
    email: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
    experience: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
    ),
    refresh: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    )
  }

  // Fetch profile data from API
  const getProfileData = async () => {
    if (!dToken || !doctorId) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const response = await fetch(`${backendUrl}/api/doctor/profile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          dtoken: dToken
        },
        body: JSON.stringify({ docId: doctorId })
      })

      const data = await response.json()

      if (data.success) {
        setProfileData(data.profileData)
        setOriginalData(data.profileData)
        setHasChanges(false)
      } else {
        toast.error(data.message || 'Failed to fetch profile')
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
      toast.error('Error fetching profile data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getProfileData()
  }, [dToken, doctorId])

  // Check for changes
  useEffect(() => {
    if (originalData && profileData) {
      const hasChanged = JSON.stringify(originalData) !== JSON.stringify(profileData)
      setHasChanges(hasChanged)
    }
  }, [profileData, originalData])

  // Update profile data
  const updateProfile = async () => {
    if (!profileData) return

    try {
      setUpdating(true)
      const updateData = {
        docId: doctorId,
        address: profileData.address,
        fees: parseFloat(profileData.fees),
        about: profileData.about,
        available: profileData.available
      }

      const response = await fetch(`${backendUrl}/api/doctor/update-profile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          dtoken: dToken
        },
        body: JSON.stringify(updateData)
      })

      const data = await response.json()

      if (data.success) {
        toast.success('Profile updated successfully')
        setIsEdit(false)
        setOriginalData(profileData)
        setHasChanges(false)
      } else {
        toast.error(data.message || 'Failed to update profile')
      }
    } catch (error) {
      console.error('Error updating profile:', error)
      toast.error('Error updating profile')
    } finally {
      setUpdating(false)
    }
  }

  const handleCancel = () => {
    setProfileData(originalData)
    setIsEdit(false)
    setHasChanges(false)
  }

  // Loading state
  if (loading) {
    return (
      <div className="w-full min-h-screen bg-gray-50 p-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-200 border-t-teal-600"></div>
          <p className="ml-4 text-gray-600 font-medium">Loading profile...</p>
        </div>
      </div>
    )
  }

  // No data state
  if (!profileData) {
    return (
      <div className="w-full min-h-screen bg-gray-50 p-6">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
          <div className="flex justify-center mb-4">
            <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Profile Not Available</h3>
          <p className="text-gray-600 mb-6">Unable to load your profile information</p>
          <button 
            onClick={getProfileData}
            className="inline-flex items-center space-x-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200 transform hover:scale-105"
          >
            {icons.refresh}
            <span>Reload Profile</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="bg-teal-100 p-2 rounded-lg">
              {icons.profile}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">My Profile</h1>
              <p className="text-gray-600">Manage your professional profile and settings</p>
            </div>
          </div>
        </div>

        {/* Changes Indicator */}
        {hasChanges && isEdit && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-2 text-amber-800">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <span className="font-medium">You have unsaved changes</span>
            </div>
          </div>
        )}
      </div>

      {/* Profile Header Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6">
        <div className="bg-gradient-to-r from-teal-500 to-teal-600 h-32"></div>
        <div className="relative px-6 pb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-end -mt-16 gap-6">
            <div className="relative">
              <div className="w-32 h-32 bg-gradient-to-r from-teal-400 to-teal-600 rounded-xl flex items-center justify-center text-white text-4xl font-bold shadow-lg border-4 border-white">
                {profileData.name?.charAt(0)?.toUpperCase() || 'D'}
              </div>
              <div className={`absolute -bottom-2 -right-2 w-8 h-8 rounded-full border-4 border-white flex items-center justify-center ${
                profileData.available ? 'bg-green-500' : 'bg-gray-400'
              }`}>
                <div className={`w-3 h-3 rounded-full ${
                  profileData.available ? 'bg-green-200' : 'bg-gray-200'
                }`}></div>
              </div>
            </div>
            
            <div className="flex-1 pt-4">
              <h1 className="text-3xl font-bold text-gray-800 mb-2">{profileData.name}</h1>
              <p className="text-teal-600 font-semibold text-lg mb-3">
                {profileData.degree} • {profileData.speciality}
              </p>
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <div className="flex items-center space-x-2 bg-gray-100 px-3 py-1 rounded-lg">
                  {icons.experience}
                  <span className="text-gray-700 font-medium">
                    {profileData.experience} years experience
                  </span>
                </div>
                <div className="flex items-center space-x-2 bg-green-100 px-3 py-1 rounded-lg">
                  {icons.money}
                  <span className="text-green-700 font-medium">
                    {currency}{profileData.fees}
                  </span>
                </div>
                <span className={`px-3 py-1 rounded-lg text-sm font-medium ${
                  profileData.available 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {profileData.available ? 'Available' : 'Unavailable'}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              {!isEdit ? (
                <button
                  onClick={() => setIsEdit(true)}
                  className="flex items-center space-x-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200 transform hover:scale-105"
                >
                  {icons.edit}
                  <span>Edit Profile</span>
                </button>
              ) : (
                <>
                  <button
                    onClick={handleCancel}
                    className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={updateProfile}
                    disabled={updating || !hasChanges}
                    className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                      updating || !hasChanges
                        ? 'bg-gray-400 text-white cursor-not-allowed'
                        : 'bg-gradient-to-r from-teal-500 to-teal-600 text-white hover:from-teal-600 hover:to-teal-700 transform hover:scale-105'
                    }`}
                  >
                    {updating ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        {icons.save}
                        <span>Save Changes</span>
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Profile Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* About Section */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
            <div className="flex items-center space-x-2">
              {icons.about}
              <h2 className="text-lg font-semibold text-gray-800">About Me</h2>
            </div>
          </div>
          <div className="p-6">
            {isEdit ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Professional Bio
                </label>
                <textarea
                  rows={8}
                  value={profileData.about || ''}
                  onChange={(e) =>
                    setProfileData(prev => ({ ...prev, about: e.target.value }))
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors resize-none"
                  placeholder="Tell patients about yourself, your expertise, approach to medicine, and what makes your practice unique..."
                />
                <p className="text-xs text-gray-500 mt-2">
                  This will be displayed to patients when they view your profile.
                </p>
              </div>
            ) : (
              <div className="prose prose-gray max-w-none">
                <p className="text-gray-700 leading-relaxed">
                  {profileData.about || (
                    <span className="text-gray-400 italic">
                      No professional bio added yet. Click "Edit Profile" to add information about yourself.
                    </span>
                  )}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Consultation Fee */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
              <div className="flex items-center space-x-2">
                {icons.money}
                <h3 className="text-lg font-semibold text-gray-800">Consultation Fee</h3>
              </div>
            </div>
            <div className="p-6">
              {isEdit ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Fee Amount
                  </label>
                  <div className="flex items-center">
                    <span className="text-gray-700 text-lg font-medium mr-3">{currency}</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={profileData.fees || ''}
                      onChange={(e) =>
                        setProfileData(prev => ({ ...prev, fees: e.target.value }))
                      }
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                      placeholder="0.00"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    This fee will be displayed to patients when booking appointments.
                  </p>
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-3xl font-bold text-teal-600 mb-2">
                    {currency}{profileData.fees}
                  </p>
                  <p className="text-sm text-gray-600">Per consultation</p>
                </div>
              )}
            </div>
          </div>

          {/* Availability */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
              <div className="flex items-center space-x-2">
                {icons.calendar}
                <h3 className="text-lg font-semibold text-gray-800">Availability</h3>
              </div>
            </div>
            <div className="p-6">
              {isEdit ? (
                <div>
                  <label className="flex items-center cursor-pointer p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={profileData.available || false}
                      onChange={(e) =>
                        setProfileData(prev => ({ ...prev, available: e.target.checked }))
                      }
                      className="w-5 h-5 text-teal-600 border-gray-300 rounded focus:ring-teal-500 focus:ring-2"
                    />
                    <div className="ml-4">
                      <span className="text-gray-800 font-medium">
                        Available for new appointments
                      </span>
                      <p className="text-xs text-gray-500 mt-1">
                        Patients can book appointments when this is enabled
                      </p>
                    </div>
                  </label>
                </div>
              ) : (
                <div className="text-center">
                  <div className={`inline-flex items-center px-4 py-3 rounded-lg text-sm font-medium ${
                    profileData.available 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    <div className={`w-3 h-3 rounded-full mr-3 ${
                      profileData.available ? 'bg-green-500' : 'bg-red-500'
                    }`}></div>
                    {profileData.available ? 'Available for appointments' : 'Currently unavailable'}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    {profileData.available 
                      ? 'Patients can book appointments with you'
                      : 'Appointment booking is disabled'
                    }
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Address Section */}
      <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            {icons.location}
            <h2 className="text-lg font-semibold text-gray-800">Clinic Address</h2>
          </div>
        </div>
        <div className="p-6">
          {isEdit ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address Line 1
                </label>
                <input
                  type="text"
                  placeholder="Street address, building name"
                  value={profileData.address?.line1 || ''}
                  onChange={(e) =>
                    setProfileData(prev => ({
                      ...prev,
                      address: { ...prev.address, line1: e.target.value }
                    }))
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address Line 2
                </label>
                <input
                  type="text"
                  placeholder="City, State, ZIP code"
                  value={profileData.address?.line2 || ''}
                  onChange={(e) =>
                    setProfileData(prev => ({
                      ...prev,
                      address: { ...prev.address, line2: e.target.value }
                    }))
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                />
              </div>
            </div>
          ) : (
            <div className="text-gray-700">
              {profileData.address?.line1 || profileData.address?.line2 ? (
                <div className="space-y-1">
                  {profileData.address?.line1 && (
                    <p className="flex items-center space-x-2">
                      <span className="font-medium">{profileData.address.line1}</span>
                    </p>
                  )}
                  {profileData.address?.line2 && (
                    <p className="text-gray-600">{profileData.address.line2}</p>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-gray-400 text-6xl mb-4">📍</div>
                  <p className="text-gray-400 italic">No clinic address provided</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Add your clinic address to help patients find you
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Contact Information */}
      <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            {icons.contact}
            <h2 className="text-lg font-semibold text-gray-800">Contact Information</h2>
          </div>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
              <div className="bg-teal-100 p-3 rounded-lg">
                {icons.email}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Email Address</p>
                <p className="text-gray-800 font-medium">{profileData.email}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
              <div className="bg-blue-100 p-3 rounded-lg">
                {icons.contact}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Phone Number</p>
                <p className="text-gray-800 font-medium">
                  {profileData.phone || 'Not provided'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DoctorProfile
