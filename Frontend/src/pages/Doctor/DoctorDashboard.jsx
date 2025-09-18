import React, { useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'  // ✅ Add this import
import { DoctorContext } from '../../context/DoctorContext'
import { AppContext } from '../../context/AppContext'
import { toast } from 'react-toastify'

const DoctorDashboard = () => {
  const { dToken, doctorId, getDashData, dashData } = useContext(DoctorContext)
  const { slotDateFormat, currency } = useContext(AppContext)
  const navigate = useNavigate()  // ✅ Add this hook
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Icons (keeping same icons...)
  const icons = {
    dashboard: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    earnings: (
      <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    appointments: (
      <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    patients: (
      <svg className="w-8 h-8 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
    refresh: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    ),
    trending: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
      </svg>
    ),
    clock: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    empty: (
      <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    error: (
      <svg className="w-16 h-16 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
      </svg>
    )
  }

  useEffect(() => {
    const fetchDashboard = async () => {
      if (!dToken || !doctorId) {
        setError('Authentication required. Please login again.')
        setLoading(false)
        return
      }

      try {
        await getDashData()
        setLoading(false)
      } catch (err) {
        setError('Failed to load dashboard data')
        setLoading(false)
      }
    }

    fetchDashboard()
  }, [])

  const refreshDashboard = async () => {
    setLoading(true)
    setError(null)
    try {
      await getDashData()
      toast.success('Dashboard refreshed successfully')
    } catch (err) {
      setError('Failed to refresh dashboard')
      toast.error('Failed to refresh dashboard')
    } finally {
      setLoading(false)
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="w-full min-h-screen bg-gray-50 p-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-200 border-t-teal-600"></div>
          <p className="ml-4 text-gray-600 font-medium">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="w-full min-h-screen bg-gray-50 p-6">
        <div className="bg-white rounded-xl border border-red-200 shadow-sm p-12 text-center">
          <div className="flex justify-center mb-4">
            {icons.error}
          </div>
          <h2 className="text-lg font-semibold text-red-800 mb-2">Dashboard Error</h2>
          <p className="text-red-600 mb-6">{error}</p>
          <div className="space-y-3">
            <button 
              onClick={refreshDashboard}
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200 transform hover:scale-105 mr-3"
            >
              {icons.refresh}
              <span>Try Again</span>
            </button>
            <button 
              onClick={() => navigate('/login')}  // ✅ Updated navigation
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-3 rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-200 transform hover:scale-105"
            >
              <span>Go to Login</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  // No data state
  if (!dashData) {
    return (
      <div className="w-full min-h-screen bg-gray-50 p-6">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
          <div className="flex justify-center mb-4">
            {icons.empty}
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">No Dashboard Data</h3>
          <p className="text-gray-600 mb-6">Unable to load your dashboard information</p>
          <button 
            onClick={refreshDashboard}
            className="inline-flex items-center space-x-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200 transform hover:scale-105"
          >
            {icons.refresh}
            <span>Refresh Dashboard</span>
          </button>
        </div>
      </div>
    )
  }

  // Success state - render dashboard
  return (
    <div className="w-full min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="bg-teal-100 p-2 rounded-lg">
              {icons.dashboard}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Doctor Dashboard</h1>
              <p className="text-gray-600">Welcome back! Here's your practice overview</p>
            </div>
          </div>
          <button 
            onClick={refreshDashboard}
            disabled={loading}
            className="flex items-center space-x-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200 transform hover:scale-105 disabled:opacity-50"
          >
            {icons.refresh}
            <span>Refresh</span>
          </button>
        </div>

        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-teal-500 to-teal-600 rounded-xl p-6 text-white shadow-lg mb-6">
          <h2 className="text-xl font-bold mb-2">Good day, Doctor!</h2>
          <p className="text-teal-100">Here's a summary of your practice performance and recent appointments.</p>
        </div>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Total Earnings</h3>
            <div className="bg-green-100 p-2 rounded-lg">
              {icons.earnings}
            </div>
          </div>
          <p className="text-3xl font-bold text-green-600 mb-2">
            {currency}{(dashData.earnings || 0).toFixed(2)}
          </p>
          <div className="flex items-center space-x-2">
            {icons.trending}
            <p className="text-xs text-green-600">This month's earnings</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Appointments</h3>
            <div className="bg-blue-100 p-2 rounded-lg">
              {icons.appointments}
            </div>
          </div>
          <p className="text-3xl font-bold text-blue-600 mb-2">{dashData.appointments || 0}</p>
          <div className="flex items-center space-x-2">
            {icons.trending}
            <p className="text-xs text-blue-600">Total scheduled</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-200 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Patients</h3>
            <div className="bg-purple-100 p-2 rounded-lg">
              {icons.patients}
            </div>
          </div>
          <p className="text-3xl font-bold text-purple-600 mb-2">{dashData.patients || 0}</p>
          <div className="flex items-center space-x-2">
            {icons.trending}
            <p className="text-xs text-purple-600">Under your care</p>
          </div>
        </div>
      </div>

      {/* Latest Appointments */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-800">Recent Appointments</h2>
          <span className="text-sm text-gray-500">Latest updates</span>
        </div>

        <div className="divide-y divide-gray-100">
          {dashData.latestAppointments && dashData.latestAppointments.length > 0 ? (
            dashData.latestAppointments.map((appointment) => (
              <div key={appointment._id} className="px-6 py-4 hover:bg-gray-50 transition-colors duration-150">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {/* Patient Avatar */}
                    <div className="w-12 h-12 bg-gradient-to-r from-teal-400 to-teal-600 rounded-full flex items-center justify-center text-white font-semibold">
                      {appointment.patientData?.name?.charAt(0)?.toUpperCase() || 'P'}
                    </div>
                    
                    {/* Patient Info */}
                    <div>
                      <p className="font-semibold text-gray-800">
                        {appointment.patientData?.name || 'Unknown Patient'}
                      </p>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <div className="flex items-center space-x-1">
                          {icons.clock}
                          <span>
                            {appointment.slotDate} at {appointment.slotTime}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Status and Amount */}
                  <div className="text-right">
                    <p className="font-bold text-gray-800 mb-1">
                      {currency}{appointment.amount}
                    </p>
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                      appointment.cancelled ? 'bg-red-100 text-red-700' : 
                      appointment.isCompleted ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {appointment.cancelled ? 'Cancelled' : 
                       appointment.isCompleted ? 'Completed' : 'Pending'}
                    </span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="px-6 py-12 text-center">
              <div className="flex justify-center mb-4">
                {icons.empty}
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">No Recent Appointments</h3>
              <p className="text-gray-600 mb-6">Your recent appointments will appear here</p>
              <button
                onClick={() => navigate('/doctor-appointments')}  // ✅ Updated navigation
                className="inline-flex items-center space-x-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200 transform hover:scale-105"
              >
                {icons.appointments}
                <span>View All Appointments</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button 
          onClick={() => navigate('/doctor-appointments')}  // ✅ Updated navigation
          className="flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white py-4 rounded-xl shadow-lg hover:shadow-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 transform hover:scale-105"
        >
          {icons.appointments}
          <span className="font-medium">My Appointments</span>
        </button>
        
        <button 
          onClick={() => navigate('/my-patients')}  // ✅ Updated navigation
          className="flex items-center justify-center space-x-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white py-4 rounded-xl shadow-lg hover:shadow-xl hover:from-purple-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-105"
        >
          {icons.patients}
          <span className="font-medium">My Patients</span>
        </button>
        
        <button 
          onClick={() => navigate('/prescriptions')}  // ✅ Updated navigation
          className="flex items-center justify-center space-x-2 bg-gradient-to-r from-green-500 to-green-600 text-white py-4 rounded-xl shadow-lg hover:shadow-xl hover:from-green-600 hover:to-green-700 transition-all duration-200 transform hover:scale-105"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <span className="font-medium">Prescriptions</span>
        </button>
        
        <button 
          onClick={() => navigate('/doctor-profile')}  // ✅ Updated navigation
          className="flex items-center justify-center space-x-2 bg-gradient-to-r from-gray-700 to-gray-800 text-white py-4 rounded-xl shadow-lg hover:shadow-xl hover:from-gray-800 hover:to-gray-900 transition-all duration-200 transform hover:scale-105"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <span className="font-medium">My Profile</span>
        </button>
      </div>
    </div>
  )
}

export default DoctorDashboard
