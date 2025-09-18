import React, { useContext, useEffect, useState } from 'react'
import { ReceptionistContext } from '../../context/ReceptionistContext'
import { AppContext } from '../../context/AppContext'
import { useNavigate } from 'react-router-dom'

const ReceptionDashboard = () => {
  const { 
    rToken, 
    getDashData, 
    dashData,
    checkInPatient,
    checkOutPatient,
    sendSMSReminder
  } = useContext(ReceptionistContext)
  
const navigate = useNavigate()
  const { currency } = useContext(AppContext)
  
  const [loading, setLoading] = useState(true)
  const [todaysAppointments, setTodaysAppointments] = useState([])
  const [waitingList, setWaitingList] = useState([])
  const [activeVisitors, setActiveVisitors] = useState([])
  const [error, setError] = useState(null)

  // Complete Icons Set
  const icons = {
    dashboard: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    appointments: (
      <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    waiting: (
      <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
    newPatients: (
      <svg className="w-8 h-8 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
      </svg>
    ),
    revenue: (
      <svg className="w-8 h-8 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    refresh: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    ),
    checkIn: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
    ),
    checkOut: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
      </svg>
    ),
    complete: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    sms: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
      </svg>
    ),
    clock: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    trending: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
      </svg>
    ),
    register: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
      </svg>
    ),
    manage: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    visitors: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
    billing: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    empty: (
      <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    error: (
      <svg className="w-16 h-16 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
      </svg>
    )
  }

  // Load dashboard data
  useEffect(() => {
    if (rToken) {
      loadDashboardData()
    }
  }, [rToken])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await getDashData()
      
      if (response && response.success) {
        setTodaysAppointments(response.appointments || [])
        setWaitingList(response.waitingList || [])
        setActiveVisitors(response.visitors || [])
      } else {
        setError('Failed to load dashboard data')
      }

    } catch (err) {
      console.error('Dashboard load error:', err)
      setError('Failed to load dashboard data')
      setTodaysAppointments([])
      setWaitingList([])
      setActiveVisitors([])
    } finally {
      setLoading(false)
    }
  }

  const handleCheckIn = async (appointmentId) => {
    try {
      const success = await checkInPatient(appointmentId)
      if (success) {
        await loadDashboardData()
      }
    } catch (err) {
      console.error('Check-in error:', err)
      setError('Failed to check in patient')
    }
  }

  const handleCheckOut = async (appointmentId) => {
    try {
      const success = await checkOutPatient(appointmentId)
      if (success) {
        await loadDashboardData()
      }
    } catch (err) {
      console.error('Check-out error:', err)
      setError('Failed to check out patient')
    }
  }

  const handleSendReminder = async (appointmentId) => {
    try {
      const message = "Your appointment is scheduled. Please arrive 15 minutes early."
      const success = await sendSMSReminder(appointmentId, message)
      if (success) {
        console.log('SMS reminder sent successfully')
      }
    } catch (err) {
      console.error('SMS reminder error:', err)
      setError('Failed to send SMS reminder')
    }
  }

  const refreshDashboard = () => {
    loadDashboardData()
  }

  // Safe helper functions
  const isCheckedIn = (appointment) => {
    return appointment.checked_in === true || appointment.checked_in === 1
  }

  const isCompleted = (appointment) => {
    return appointment.is_completed === true || appointment.is_completed === 1
  }

  const isCancelled = (appointment) => {
    return appointment.cancelled === true || appointment.cancelled === 1
  }

  // Loading state
  if (loading) {
    return (
      <div className="w-full min-h-screen bg-gray-50 p-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-200 border-t-teal-600"></div>
          <p className="ml-4 text-gray-600 font-medium">Loading dashboard...</p>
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
          <button 
            onClick={refreshDashboard}
            className="inline-flex items-center space-x-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200 transform hover:scale-105"
          >
            {icons.refresh}
            <span>Retry</span>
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
              {icons.dashboard}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Reception Dashboard</h1>
              <p className="text-gray-600">Manage appointments, patients, and daily operations</p>
            </div>
          </div>
          <button 
            onClick={refreshDashboard}
            disabled={loading}
            className="flex items-center space-x-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200 transform hover:scale-105 disabled:opacity-50"
          >
            {icons.refresh}
            <span>{loading ? 'Loading...' : 'Refresh'}</span>
          </button>
        </div>

        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-teal-500 to-teal-600 rounded-xl p-6 text-white shadow-lg mb-6">
          <h2 className="text-xl font-bold mb-2">Welcome to Reception Dashboard</h2>
          <p className="text-teal-100">Manage today's appointments, patient check-ins, and front desk operations efficiently.</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Today's Appointments</h3>
            <div className="bg-blue-100 p-2 rounded-lg">
              {icons.appointments}
            </div>
          </div>
          <p className="text-3xl font-bold text-blue-600 mb-2">
            {dashData?.todaysAppointments || 0}
          </p>
          <div className="flex items-center space-x-2">
            {icons.trending}
            <p className="text-xs text-blue-600">Scheduled for today</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Waiting Patients</h3>
            <div className="bg-green-100 p-2 rounded-lg">
              {icons.waiting}
            </div>
          </div>
          <p className="text-3xl font-bold text-green-600 mb-2">
            {dashData?.waitingPatients || 0}
          </p>
          <div className="flex items-center space-x-2">
            {icons.trending}
            <p className="text-xs text-green-600">Currently waiting</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">New Registrations</h3>
            <div className="bg-yellow-100 p-2 rounded-lg">
              {icons.newPatients}
            </div>
          </div>
          <p className="text-3xl font-bold text-yellow-600 mb-2">
            {dashData?.newPatients || 0}
          </p>
          <div className="flex items-center space-x-2">
            {icons.trending}
            <p className="text-xs text-yellow-600">New today</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Today's Revenue</h3>
            <div className="bg-purple-100 p-2 rounded-lg">
              {icons.revenue}
            </div>
          </div>
          <p className="text-3xl font-bold text-purple-600 mb-2">
            {currency}{dashData?.todaysRevenue || 0}
          </p>
          <div className="flex items-center space-x-2">
            {icons.trending}
            <p className="text-xs text-purple-600">Collected today</p>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        
        {/* Today's Appointments */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-800">Today's Appointments</h2>
            <span className="text-sm text-gray-500">{todaysAppointments.length} scheduled</span>
          </div>
          <div className="p-6 max-h-96 overflow-y-auto">
            {todaysAppointments.length === 0 ? (
              <div className="text-center py-12">
                <div className="flex justify-center mb-4">
                  {icons.empty}
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">No Appointments Today</h3>
                <p className="text-gray-600">All appointments for today will appear here</p>
              </div>
            ) : (
              <div className="space-y-4">
                {todaysAppointments.map((appointment) => (
                  <div key={appointment.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-teal-400 to-teal-600 rounded-full flex items-center justify-center text-white font-semibold">
                        {appointment.patient?.name?.charAt(0)?.toUpperCase() || 'P'}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">
                          {appointment.patient?.name || 'Unknown Patient'}
                        </p>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <span>Dr. {appointment.doctor?.user?.name || 'Unknown Doctor'}</span>
                          <div className="flex items-center space-x-1">
                            {icons.clock}
                            <span>{appointment.slot_time}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Action Buttons with Check In/Check Out */}
                    <div className="flex items-center space-x-2">
                      {/* Completed Status */}
                      {isCompleted(appointment) ? (
                        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                          Completed
                        </span>
                      ) : 
                      /* Cancelled Status */
                      isCancelled(appointment) ? (
                        <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                          Cancelled
                        </span>
                      ) : 
                      /* Checked In - Show Check Out Button */
                      isCheckedIn(appointment) ? (
                        <>
                          <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                            Checked In
                          </span>
                          <button 
                            onClick={() => handleCheckOut(appointment.id)}
                            className="flex items-center space-x-1 px-3 py-2 bg-blue-600 text-white rounded-lg text-xs hover:bg-blue-700 transition-colors"
                            title="Check Out Patient"
                          >
                            {icons.checkOut}
                            <span>Check Out</span>
                          </button>
                        </>
                      ) : 
                      /* Not Checked In - Show Check In Button */
                      (
                        <button 
                          onClick={() => handleCheckIn(appointment.id)}
                          className="flex items-center space-x-1 px-3 py-2 bg-teal-600 text-white rounded-lg text-xs hover:bg-teal-700 transition-colors"
                        >
                          {icons.checkIn}
                          <span>Check In</span>
                        </button>
                      )}
                      
                      {/* SMS Reminder - Only for active appointments */}
                      {!isCancelled(appointment) && !isCompleted(appointment) && (
                        <button 
                          onClick={() => handleSendReminder(appointment.id)}
                          className="flex items-center space-x-1 px-3 py-2 bg-gray-200 text-gray-700 rounded-lg text-xs hover:bg-gray-300 transition-colors"
                          title="Send SMS Reminder"
                        >
                          {icons.sms}
                          <span className="hidden sm:inline">SMS</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Waiting List */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-800">Waiting List</h2>
            <span className="text-sm text-gray-500">{waitingList.length} waiting</span>
          </div>
          <div className="p-6 max-h-96 overflow-y-auto">
            {waitingList.length === 0 ? (
              <div className="text-center py-12">
                <div className="flex justify-center mb-4">
                  {icons.empty}
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">No Patients Waiting</h3>
                <p className="text-gray-600">Checked-in patients will appear here</p>
              </div>
            ) : (
              <div className="space-y-3">
                {waitingList.map((patient) => (
                  <div key={patient.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-teal-400 to-teal-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                        {patient.patient?.name?.charAt(0)?.toUpperCase() || 'P'}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">
                          {patient.patient?.name || 'Unknown Patient'}
                        </p>
                        <p className="text-xs text-gray-500">
                          Dr. {patient.doctor?.user?.name || 'Unknown Doctor'}
                        </p>
                        {patient.check_in_time && (
                          <div className="flex items-center space-x-1 text-xs text-gray-400">
                            {icons.clock}
                            <span>
                              Checked in: {new Date(patient.check_in_time).toLocaleTimeString()}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {/* Check Out Button in Waiting List */}
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-1 bg-orange-100 text-orange-800 rounded-full text-xs font-medium">
                        Waiting
                      </span>
                      <button 
                        onClick={() => handleCheckOut(patient.id)}
                        className="flex items-center space-x-1 px-2 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 transition-colors"
                        title="Check Out Patient"
                      >
                        {icons.checkOut}
                        <span className="hidden sm:inline">Check Out</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* <button 
            onClick={() => navigate('/patient-registration')}
            className="flex flex-col items-center justify-center p-6 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            {icons.register}
            <span className="mt-2 font-medium">Register Patient</span>
          </button> */}
          
          <button 
            onClick={() => navigate('/manage-appointments')}
            className="flex flex-col items-center justify-center p-6 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            {icons.manage}
            <span className="mt-2 font-medium">Manage Appointments</span>
          </button>
          
          <button 
            onClick={() => navigate( '/visitor-management')}
            className="flex flex-col items-center justify-center p-6 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl hover:from-purple-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            {icons.visitors}
            <span className="mt-2 font-medium">Visitor Management</span>
          </button>
          
          <button 
            onClick={() => navigate('/reception-billing')}
            className="flex flex-col items-center justify-center p-6 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white rounded-xl hover:from-yellow-600 hover:to-yellow-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            {icons.billing}
            <span className="mt-2 font-medium">Billing</span>
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      {dashData?.recentAppointments && dashData.recentAppointments.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-800">Recent Activity</h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {dashData.recentAppointments.slice(0, 5).map((activity, index) => (
                <div key={activity.id || index} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                  <div className="w-3 h-3 bg-teal-500 rounded-full flex-shrink-0"></div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-800">
                      <span className="font-medium">{activity.patientName}</span> - {activity.status} appointment with Dr. {activity.doctorName}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(activity.slot_date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ReceptionDashboard
