import React, { useContext, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { AdminContext } from '../../context/AdminContext'
import { AppContext } from '../../context/AppContext'
import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

const Dashboard = () => {
  const { aToken, getDashData, cancelAppointment, dashData } = useContext(AdminContext) || {}
  const { slotDateFormat } = useContext(AppContext) || {}
  const navigate = useNavigate()
  const hasFetched = useRef(false)

  useEffect(() => {
    if (aToken && getDashData && !hasFetched.current) {
      getDashData()
      hasFetched.current = true
    }
  }, [aToken, getDashData])

  // Enhanced chart data
  const chartData = [
    { name: 'Mon', appointments: 12 },
    { name: 'Tue', appointments: 18 },
    { name: 'Wed', appointments: 10 },
    { name: 'Thu', appointments: 22 },
    { name: 'Fri', appointments: 15 },
    { name: 'Sat', appointments: 25 },
    { name: 'Sun', appointments: 8 },
  ]

  // SVG Icons
  const icons = {
    doctors: (
      <svg className="w-6 h-6 sm:w-8 sm:h-8 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
    appointments: (
      <svg className="w-6 h-6 sm:w-8 sm:h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    patients: (
      <svg className="w-6 h-6 sm:w-8 sm:h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
    add: (
      <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
      </svg>
    ),
    calendar: (
      <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    billing: (
      <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    reports: (
      <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    cancel: (
      <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    )
  }

  // Loading state
  if (!dashData) {
    return (
      <div className="w-full h-screen flex justify-center items-center bg-gray-50 px-4">
        <div className="flex flex-col sm:flex-row items-center">
          <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-4 border-teal-200 border-t-teal-600"></div>
          <p className="mt-4 sm:mt-0 sm:ml-4 text-gray-600 font-medium text-center text-sm sm:text-base">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full min-h-screen bg-gray-50">
      <div className="w-full p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-6">
        {/* Welcome Section */}
        <div className="w-full bg-gradient-to-r from-teal-500 to-teal-600 rounded-lg sm:rounded-xl p-4 sm:p-6 text-white shadow-lg">
          <h1 className="text-lg sm:text-xl lg:text-2xl font-bold mb-2">Welcome to Admin Dashboard</h1>
          <p className="text-teal-100 text-sm sm:text-base">Monitor your healthcare facility's performance and manage operations efficiently.</p>
        </div>

        {/* Stats Cards */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
          <div className="bg-white p-4 sm:p-6 rounded-lg sm:rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-200">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-2xl sm:text-3xl font-bold text-gray-800 truncate">{dashData.doctors || 0}</p>
                <p className="text-gray-600 font-medium text-sm sm:text-base">Total Doctors</p>
                <p className="text-xs sm:text-sm text-teal-600 mt-1">+2 this month</p>
              </div>
              <div className="bg-teal-100 p-2 sm:p-3 rounded-lg ml-3 flex-shrink-0">
                {icons.doctors}
              </div>
            </div>
          </div>

          <div className="bg-white p-4 sm:p-6 rounded-lg sm:rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-200">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-2xl sm:text-3xl font-bold text-gray-800 truncate">{dashData.appointments || 0}</p>
                <p className="text-gray-600 font-medium text-sm sm:text-base">Appointments</p>
                <p className="text-xs sm:text-sm text-blue-600 mt-1">+15 today</p>
              </div>
              <div className="bg-blue-100 p-2 sm:p-3 rounded-lg ml-3 flex-shrink-0">
                {icons.appointments}
              </div>
            </div>
          </div>

          <div className="bg-white p-4 sm:p-6 rounded-lg sm:rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-200 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-2xl sm:text-3xl font-bold text-gray-800 truncate">{dashData.patients || 0}</p>
                <p className="text-gray-600 font-medium text-sm sm:text-base">Total Patients</p>
                <p className="text-xs sm:text-sm text-green-600 mt-1">+8 this week</p>
              </div>
              <div className="bg-green-100 p-2 sm:p-3 rounded-lg ml-3 flex-shrink-0">
                {icons.patients}
              </div>
            </div>
          </div>
        </div>

        {/* Chart and Latest Bookings Grid */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Chart Section */}
          <div className="lg:col-span-2 bg-white p-4 sm:p-6 rounded-lg sm:rounded-xl border border-gray-200 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 space-y-2 sm:space-y-0">
              <h2 className="text-lg sm:text-xl font-bold text-gray-800">Weekly Appointments Overview</h2>
              <div className="flex items-center space-x-2 text-xs sm:text-sm text-gray-600">
                <div className="w-3 h-3 bg-teal-500 rounded-full"></div>
                <span>Appointments</span>
              </div>
            </div>
            <div className="w-full h-64 sm:h-80 lg:h-96">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                  <Line 
                    type="monotone" 
                    dataKey="appointments" 
                    stroke="#14B8A6" 
                    strokeWidth={2}
                    dot={{ fill: '#14B8A6', strokeWidth: 2, r: 3 }}
                    activeDot={{ r: 5, stroke: '#14B8A6', strokeWidth: 2 }}
                  />
                  <CartesianGrid stroke="#F3F4F6" strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="name" 
                    tick={{ fill: '#6B7280', fontSize: 12 }}
                    tickLine={{ stroke: '#E5E7EB' }}
                  />
                  <YAxis 
                    tick={{ fill: '#6B7280', fontSize: 12 }}
                    tickLine={{ stroke: '#E5E7EB' }}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E5E7EB',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                      fontSize: '14px'
                    }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Latest Bookings */}
          <div className="lg:col-span-1 bg-white rounded-lg sm:rounded-xl border border-gray-200 shadow-sm flex flex-col">
            <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200">
              <h2 className="text-lg sm:text-xl font-bold text-gray-800">Latest Bookings</h2>
              <span className="text-xs sm:text-sm text-gray-500">Last 5</span>
            </div>

            <div className="divide-y divide-gray-100 flex-1 overflow-hidden">
              <div className="max-h-64 sm:max-h-80 lg:max-h-96 overflow-y-auto">
                {(!dashData.latestAppointments || dashData.latestAppointments.length === 0) ? (
                  <div className="px-4 sm:px-6 py-8 sm:py-12 text-center text-gray-500">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                      {icons.appointments}
                    </div>
                    <p className="font-medium text-sm sm:text-base">No recent bookings</p>
                    <p className="text-xs sm:text-sm mt-1">Appointments will appear here</p>
                  </div>
                ) : (
                  dashData.latestAppointments.slice(0, 5).map((item, index) => (
                    <div className="flex items-center px-4 sm:px-6 py-3 sm:py-4 hover:bg-gray-50 transition-colors duration-150" key={item._id || index}>
                      <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-teal-400 to-teal-600 rounded-full flex items-center justify-center text-white font-semibold text-xs sm:text-sm flex-shrink-0">
                        {item?.docData?.name?.charAt(0) || 'D'}
                      </div>
                      <div className="flex-1 ml-2 sm:ml-3 min-w-0">
                        <p className="font-semibold text-gray-800 text-xs sm:text-sm truncate">
                          {item?.docData?.name || 'Unknown Doctor'}
                        </p>
                        <p className="text-xs text-gray-600 truncate">
                          {item?.slotDate ? (slotDateFormat ? slotDateFormat(item.slotDate) : item.slotDate) : 'No date'}
                        </p>
                      </div>
                      <div className="flex items-center ml-2 flex-shrink-0">
                        {item?.cancelled ? (
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-700">
                            Cancelled
                          </span>
                        ) : item?.isCompleted ? (
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-700">
                            Completed
                          </span>
                        ) : (
                          <button
                            onClick={() => item._id && cancelAppointment && cancelAppointment(item._id)}
                            className="p-1 sm:p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors duration-150"
                            title="Cancel Appointment"
                          >
                            {icons.cancel}
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions - Responsive Grid */}
        <div className="w-full grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
          <button 
            onClick={() => navigate('/add-doctor')}
            className="flex items-center justify-center space-x-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white py-3 sm:py-4 px-4 rounded-lg sm:rounded-xl shadow-lg hover:shadow-xl hover:from-teal-600 hover:to-teal-700 transition-all duration-200 transform hover:scale-105"
          >
            {icons.add}
            <span className="font-medium text-sm sm:text-base">Add Doctor</span>
          </button>
          
          <button 
            onClick={() => navigate('/admin-billing')}
            className="flex items-center justify-center space-x-2 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white py-3 sm:py-4 px-4 rounded-lg sm:rounded-xl shadow-lg hover:shadow-xl hover:from-yellow-600 hover:to-yellow-700 transition-all duration-200 transform hover:scale-105"
          >
            {icons.billing}
            <span className="font-medium text-sm sm:text-base">Billing</span>
          </button>
          
          <button 
            onClick={() => navigate('/admin-reports')}
            className="flex items-center justify-center space-x-2 bg-gradient-to-r from-gray-700 to-gray-800 text-white py-3 sm:py-4 px-4 rounded-lg sm:rounded-xl shadow-lg hover:shadow-xl hover:from-gray-800 hover:to-gray-900 transition-all duration-200 transform hover:scale-105 xs:col-span-2 lg:col-span-1"
          >
            {icons.reports}
            <span className="font-medium text-sm sm:text-base">Reports</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
