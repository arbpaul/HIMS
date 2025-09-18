import React, { useContext, useEffect, useState } from 'react'
import { AdminContext } from '../../context/AdminContext'
import { AppContext } from '../../context/AppContext'
import { toast } from 'react-toastify'

const AdminReports = () => {
  const { aToken, backendUrl } = useContext(AdminContext)
  const { currency } = useContext(AppContext)
  const [loading, setLoading] = useState(true)
  const [reportsData, setReportsData] = useState(null)
  const [selectedPeriod, setSelectedPeriod] = useState('month')
  const [selectedReport, setSelectedReport] = useState('overview')

  // Icons
  const icons = {
    reports: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    calendar: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    filter: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.414A1 1 0 013 6.707V4z" />
      </svg>
    ),
    download: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    refresh: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    ),
    appointments: (
      <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    revenue: (
      <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    patients: (
      <svg className="w-8 h-8 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
    doctors: (
      <svg className="w-8 h-8 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
    activity: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    trending: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
      </svg>
    ),
    empty: (
      <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    )
  }

  // Fetch reports data from API
  const fetchReports = async (period) => {
    try {
      setLoading(true)
      const response = await fetch(`${backendUrl}/api/admin/reports?period=${period}`, {
        headers: {
          atoken: aToken
        }
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      if (data.success) {
        setReportsData(data.reportsData)
      } else {
        toast.error(data.message || 'Failed to fetch reports')
      }
    } catch (error) {
      toast.error('Error fetching reports: ' + error.message)
      console.error('Fetch reports error:', error)
    } finally {
      setLoading(false)
    }
  }

  // Export reports as PDF
  const exportToPDF = () => {
    if (!reportsData) {
      toast.error('No data to export')
      return
    }
    
    const reportContent = `
      <html>
        <head>
          <title>Hospital Reports - ${selectedPeriod}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; color: #374151; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #14B8A6; padding-bottom: 20px; }
            .header h1 { color: #14B8A6; margin: 0; }
            .stats { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin-bottom: 30px; }
            .stat-card { border: 2px solid #E5E7EB; padding: 20px; border-radius: 8px; text-align: center; }
            .stat-value { font-size: 28px; font-weight: bold; margin: 10px 0; }
            .revenue-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
            .revenue-table th, .revenue-table td { border: 1px solid #D1D5DB; padding: 12px; text-align: left; }
            .revenue-table th { background-color: #F3F4F6; font-weight: bold; }
            .total-row { background-color: #EFF6FF; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>HIMS - Healthcare Information System</h1>
            <h2>Reports & Analytics - ${selectedPeriod.toUpperCase()}</h2>
            <p>Generated on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</p>
          </div>
          
          <div class="stats">
            <div class="stat-card">
              <h3>Total Appointments</h3>
              <div class="stat-value" style="color: #3B82F6;">${reportsData.totalAppointments || 0}</div>
              <small>This ${selectedPeriod}</small>
            </div>
            <div class="stat-card">
              <h3>Total Revenue</h3>
              <div class="stat-value" style="color: #10B981;">${currency}${(reportsData.totalRevenue || 0).toFixed(2)}</div>
              <small>This ${selectedPeriod}</small>
            </div>
            <div class="stat-card">
              <h3>New Patients</h3>
              <div class="stat-value" style="color: #8B5CF6;">${reportsData.newPatients || 0}</div>
              <small>This ${selectedPeriod}</small>
            </div>
            <div class="stat-card">
              <h3>Active Doctors</h3>
              <div class="stat-value" style="color: #14B8A6;">${reportsData.activeDoctors || 0}</div>
              <small>Currently active</small>
            </div>
          </div>

          <h3>Revenue Breakdown</h3>
          <table class="revenue-table">
            <thead>
              <tr>
                <th>Revenue Source</th>
                <th>Amount</th>
                <th>Percentage</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Consultation Fees</td>
                <td>${currency}${(reportsData.consultationRevenue || 0).toFixed(2)}</td>
                <td>${reportsData.totalRevenue > 0 ? ((reportsData.consultationRevenue || 0) / reportsData.totalRevenue * 100).toFixed(1) : 0}%</td>
              </tr>
              <tr>
                <td>Pharmacy Sales</td>
                <td>${currency}${(reportsData.pharmacyRevenue || 0).toFixed(2)}</td>
                <td>${reportsData.totalRevenue > 0 ? ((reportsData.pharmacyRevenue || 0) / reportsData.totalRevenue * 100).toFixed(1) : 0}%</td>
              </tr>
              <tr>
                <td>Lab Tests</td>
                <td>${currency}${(reportsData.labRevenue || 0).toFixed(2)}</td>
                <td>${reportsData.totalRevenue > 0 ? ((reportsData.labRevenue || 0) / reportsData.totalRevenue * 100).toFixed(1) : 0}%</td>
              </tr>
              <tr>
                <td>Other Services</td>
                <td>${currency}${(reportsData.otherRevenue || 0).toFixed(2)}</td>
                <td>${reportsData.totalRevenue > 0 ? ((reportsData.otherRevenue || 0) / reportsData.totalRevenue * 100).toFixed(1) : 0}%</td>
              </tr>
              <tr class="total-row">
                <td><strong>Total Revenue</strong></td>
                <td><strong>${currency}${(reportsData.totalRevenue || 0).toFixed(2)}</strong></td>
                <td><strong>100%</strong></td>
              </tr>
            </tbody>
          </table>
        </body>
      </html>
    `

    const newWindow = window.open('', '_blank')
    newWindow.document.write(reportContent)
    newWindow.document.close()
    newWindow.print()
    toast.success('Report opened for printing/PDF export')
  }

  useEffect(() => {
    if (aToken) {
      fetchReports(selectedPeriod)
    }
  }, [aToken, selectedPeriod])

  // Loading state
  if (loading && !reportsData) {
    return (
      <div className="w-full min-h-screen bg-gray-50 p-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-200 border-t-teal-600"></div>
          <p className="ml-4 text-gray-600 font-medium">Loading reports...</p>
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
              {icons.reports}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Reports & Analytics</h1>
              <p className="text-gray-600">Comprehensive insights and performance metrics</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={exportToPDF}
              disabled={!reportsData}
              className="flex items-center space-x-2 bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 transform hover:scale-105 disabled:opacity-50"
            >
              {icons.download}
              <span>Export PDF</span>
            </button>
            <button 
              onClick={() => fetchReports(selectedPeriod)}
              disabled={loading}
              className="flex items-center space-x-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200 transform hover:scale-105 disabled:opacity-50"
            >
              {icons.refresh}
              <span>{loading ? 'Loading...' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Period Filter */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                {icons.calendar}
              </div>
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors bg-white min-w-[150px]"
              >
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="quarter">This Quarter</option>
                <option value="year">This Year</option>
              </select>
            </div>

            {/* Report Type Filter */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                {icons.filter}
              </div>
              <select
                value={selectedReport}
                onChange={(e) => setSelectedReport(e.target.value)}
                className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors bg-white min-w-[150px]"
              >
                <option value="overview">Overview</option>
                <option value="financial">Financial</option>
                <option value="appointments">Appointments</option>
                <option value="patients">Patients</option>
              </select>
            </div>
          </div>

          {/* Period Info */}
          <div className="mt-4 pt-4 border-t border-gray-100 text-sm text-gray-600">
            <span>Showing {selectedReport} data for <span className="font-semibold text-gray-800">{selectedPeriod.replace('_', ' ')}</span></span>
            {reportsData && (
              <span className="ml-4">Last updated: <span className="font-semibold text-gray-800">{new Date().toLocaleDateString()}</span></span>
            )}
          </div>
        </div>
      </div>

      {!reportsData ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
          <div className="flex justify-center mb-4">
            {icons.empty}
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">No report data available</h3>
          <p className="text-gray-600 mb-6">Reports will appear here once data is generated</p>
          <button
            onClick={() => fetchReports(selectedPeriod)}
            className="inline-flex items-center space-x-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200 transform hover:scale-105"
          >
            {icons.refresh}
            <span>Try Again</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-gray-600 text-sm font-medium">Total Appointments</h3>
                <div className="bg-blue-100 p-2 rounded-lg">
                  {icons.appointments}
                </div>
              </div>
              <p className="text-3xl font-bold text-blue-600 mb-2">{reportsData.totalAppointments || 0}</p>
              <div className="flex items-center space-x-2">
                {icons.trending}
                <p className="text-xs text-green-600">
                  {reportsData.appointmentGrowth > 0 ? '+' : ''}{reportsData.appointmentGrowth || 0}% from last period
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-gray-600 text-sm font-medium">Total Revenue</h3>
                <div className="bg-green-100 p-2 rounded-lg">
                  {icons.revenue}
                </div>
              </div>
              <p className="text-3xl font-bold text-green-600 mb-2">{currency}{(reportsData.totalRevenue || 0).toFixed(2)}</p>
              <div className="flex items-center space-x-2">
                {icons.trending}
                <p className="text-xs text-green-600">
                  {reportsData.revenueGrowth > 0 ? '+' : ''}{reportsData.revenueGrowth || 0}% from last period
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-gray-600 text-sm font-medium">New Patients</h3>
                <div className="bg-purple-100 p-2 rounded-lg">
                  {icons.patients}
                </div>
              </div>
              <p className="text-3xl font-bold text-purple-600 mb-2">{reportsData.newPatients || 0}</p>
              <div className="flex items-center space-x-2">
                {icons.trending}
                <p className="text-xs text-green-600">
                  {reportsData.patientGrowth > 0 ? '+' : ''}{reportsData.patientGrowth || 0}% from last period
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-gray-600 text-sm font-medium">Active Doctors</h3>
                <div className="bg-teal-100 p-2 rounded-lg">
                  {icons.doctors}
                </div>
              </div>
              <p className="text-3xl font-bold text-teal-600 mb-2">{reportsData.activeDoctors || 0}</p>
              <p className="text-xs text-gray-500">Currently available</p>
            </div>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Department Statistics */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-800">Appointments by Department</h3>
                <div className="text-xs text-gray-500">
                  Total: {reportsData.totalAppointments || 0}
                </div>
              </div>
              <div className="space-y-4">
                {reportsData.departmentStats?.length > 0 ? (
                  reportsData.departmentStats.map((dept, index) => {
                    const percentage = reportsData.totalAppointments > 0 ? (dept.count / reportsData.totalAppointments) * 100 : 0;
                    return (
                      <div key={index} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-700 font-medium">{dept.name}</span>
                          <div className="text-right">
                            <span className="text-sm font-semibold text-gray-800">{dept.count}</span>
                            <span className="text-xs text-gray-500 ml-2">({percentage.toFixed(1)}%)</span>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-teal-500 to-teal-600 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    )
                  })
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-500">No department data available</p>
                  </div>
                )}
              </div>
            </div>

            {/* Revenue Breakdown */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-800 mb-6">Revenue Breakdown</h3>
              <div className="space-y-4">
                {[
                  { label: 'Consultation Fees', value: reportsData.consultationRevenue || 0, color: 'text-blue-600' },
                  { label: 'Pharmacy Sales', value: reportsData.pharmacyRevenue || 0, color: 'text-green-600' },
                  { label: 'Lab Tests', value: reportsData.labRevenue || 0, color: 'text-purple-600' },
                  { label: 'Other Services', value: reportsData.otherRevenue || 0, color: 'text-orange-600' }
                ].map((item, index) => {
                  const percentage = reportsData.totalRevenue > 0 ? (item.value / reportsData.totalRevenue * 100) : 0;
                  return (
                    <div key={index} className="flex justify-between items-center py-2">
                      <span className="text-gray-700">{item.label}</span>
                      <div className="text-right">
                        <span className={`font-semibold ${item.color}`}>{currency}{item.value.toFixed(2)}</span>
                        <span className="text-xs text-gray-500 ml-2">({percentage.toFixed(1)}%)</span>
                      </div>
                    </div>
                  )
                })}
                <div className="border-t border-gray-200 pt-4 mt-4">
                  <div className="flex justify-between items-center font-bold text-lg">
                    <span className="text-gray-800">Total Revenue</span>
                    <span className="text-teal-600">{currency}{(reportsData.totalRevenue || 0).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-800">Recent Activity</h3>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                {icons.activity}
                <span>Live updates</span>
              </div>
            </div>
            <div className="space-y-3">
              {reportsData.recentActivity?.length > 0 ? (
                reportsData.recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className={`w-3 h-3 rounded-full flex-shrink-0 ${
                      activity.type === 'appointment' ? 'bg-green-500' :
                      activity.type === 'payment' ? 'bg-blue-500' :
                      activity.type === 'doctor' ? 'bg-purple-500' : 'bg-gray-500'
                    }`}></div>
                    <span className="text-sm flex-1 text-gray-700">{activity.message}</span>
                    <span className="text-xs text-gray-500 whitespace-nowrap">{activity.time}</span>
                  </div>
                ))
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                    <div className="w-3 h-3 bg-green-500 rounded-full flex-shrink-0"></div>
                    <span className="text-sm flex-1 text-gray-700">System running smoothly</span>
                    <span className="text-xs text-gray-500 whitespace-nowrap">Now</span>
                  </div>
                  <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                    <div className="w-3 h-3 bg-blue-500 rounded-full flex-shrink-0"></div>
                    <span className="text-sm flex-1 text-gray-700">Reports generated successfully</span>
                    <span className="text-xs text-gray-500 whitespace-nowrap">Just now</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Appointment Status Comparison */}
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-6">Appointment Status Overview</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-6 bg-blue-50 rounded-xl">
                <p className="text-3xl font-bold text-blue-600 mb-2">{reportsData.completedAppointments || 0}</p>
                <p className="text-sm font-medium text-gray-600 mb-1">Completed Appointments</p>
                <p className="text-xs text-blue-600">
                  {reportsData.totalAppointments > 0 ? 
                    ((reportsData.completedAppointments || 0) / reportsData.totalAppointments * 100).toFixed(1) : 0}% of total
                </p>
              </div>
              <div className="text-center p-6 bg-yellow-50 rounded-xl">
                <p className="text-3xl font-bold text-yellow-600 mb-2">{reportsData.pendingAppointments || 0}</p>
                <p className="text-sm font-medium text-gray-600 mb-1">Pending Appointments</p>
                <p className="text-xs text-yellow-600">
                  {reportsData.totalAppointments > 0 ? 
                    ((reportsData.pendingAppointments || 0) / reportsData.totalAppointments * 100).toFixed(1) : 0}% of total
                </p>
              </div>
              <div className="text-center p-6 bg-red-50 rounded-xl">
                <p className="text-3xl font-bold text-red-600 mb-2">{reportsData.cancelledAppointments || 0}</p>
                <p className="text-sm font-medium text-gray-600 mb-1">Cancelled Appointments</p>
                <p className="text-xs text-red-600">
                  {reportsData.totalAppointments > 0 ? 
                    ((reportsData.cancelledAppointments || 0) / reportsData.totalAppointments * 100).toFixed(1) : 0}% of total
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminReports
