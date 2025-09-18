import React, { useContext, useEffect, useState } from 'react'
import { DoctorContext } from '../../context/DoctorContext'
import { AppContext } from '../../context/AppContext'
import { toast } from 'react-toastify'

const DoctorAppointments = () => {
  const { dToken, doctorId, backendUrl } = useContext(DoctorContext)
  const { currency, slotDateFormat } = useContext(AppContext)
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [appointmentsPerPage] = useState(10)

  // Icons
  const icons = {
    appointments: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    search: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    ),
    filter: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.414A1 1 0 013 6.707V4z" />
      </svg>
    ),
    refresh: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    ),
    complete: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
    ),
    cancel: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
    clock: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    money: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    empty: (
      <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    )
  }

  // Fetch appointments
  useEffect(() => {
    let isMounted = true

    const fetchAppointments = async () => {
      if (!dToken || !doctorId) return
      
      try {
        setLoading(true)
        const response = await fetch(`${backendUrl}/api/doctor/appointments`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            dtoken: dToken
          },
          body: JSON.stringify({ docId: doctorId })
        })

        const data = await response.json()

        if (isMounted) {
          if (data.success) {
            setAppointments(data.appointments || [])
          } else {
            toast.error(data.message || 'Failed to fetch appointments')
          }
          setLoading(false)
        }
      } catch (error) {
        if (isMounted) {
          console.error('Error fetching appointments:', error)
          toast.error('Error fetching appointments')
          setLoading(false)
        }
      }
    }

    fetchAppointments()

    return () => {
      isMounted = false
    }
  }, [dToken, doctorId, backendUrl])

  // Cancel appointment
  const cancelAppointment = async (appointmentId) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return

    try {
      const response = await fetch(`${backendUrl}/api/doctor/cancel-appointment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          dtoken: dToken
        },
        body: JSON.stringify({ 
          docId: doctorId, 
          appointmentId: appointmentId 
        })
      })

      const data = await response.json()

      if (data.success) {
        toast.success('Appointment cancelled successfully')
        setAppointments(prev => 
          prev.map(apt => 
            apt._id === appointmentId 
              ? { ...apt, cancelled: true } 
              : apt
          )
        )
      } else {
        toast.error(data.message || 'Failed to cancel appointment')
      }
    } catch (error) {
      console.error('Error cancelling appointment:', error)
      toast.error('Error cancelling appointment')
    }
  }

  // Complete appointment
  const completeAppointment = async (appointmentId) => {
    try {
      const response = await fetch(`${backendUrl}/api/doctor/complete-appointment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          dtoken: dToken
        },
        body: JSON.stringify({ 
          docId: doctorId, 
          appointmentId: appointmentId 
        })
      })

      const data = await response.json()

      if (data.success) {
        toast.success('Appointment marked as completed')
        setAppointments(prev => 
          prev.map(apt => 
            apt._id === appointmentId 
              ? { ...apt, isCompleted: true } 
              : apt
          )
        )
      } else {
        toast.error(data.message || 'Failed to complete appointment')
      }
    } catch (error) {
      console.error('Error completing appointment:', error)
      toast.error('Error completing appointment')
    }
  }

  // Refresh appointments
  const refreshAppointments = async () => {
    if (!dToken || !doctorId) return
    
    try {
      setLoading(true)
      const response = await fetch(`${backendUrl}/api/doctor/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          dtoken: dToken
        },
        body: JSON.stringify({ docId: doctorId })
      })

      const data = await response.json()

      if (data.success) {
        setAppointments(data.appointments || [])
        toast.success('Appointments refreshed successfully')
      } else {
        toast.error(data.message || 'Failed to fetch appointments')
      }
    } catch (error) {
      console.error('Error fetching appointments:', error)
      toast.error('Error fetching appointments')
    } finally {
      setLoading(false)
    }
  }

  // Filter and search appointments
  const filteredAppointments = appointments.filter(appointment => {
    const matchesFilter = (() => {
      if (filter === 'All') return true
      if (filter === 'Pending') return !appointment.cancelled && !appointment.isCompleted
      if (filter === 'Completed') return appointment.isCompleted
      if (filter === 'Cancelled') return appointment.cancelled
      return true
    })()

    const matchesSearch = appointment.patientData?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    
    return matchesFilter && matchesSearch
  })

  // Pagination
  const indexOfLastAppointment = currentPage * appointmentsPerPage
  const indexOfFirstAppointment = indexOfLastAppointment - appointmentsPerPage
  const currentAppointments = filteredAppointments.slice(indexOfFirstAppointment, indexOfLastAppointment)
  const totalPages = Math.ceil(filteredAppointments.length / appointmentsPerPage)

  // Get status counts
  const statusCounts = {
    all: appointments.length,
    pending: appointments.filter(apt => !apt.cancelled && !apt.isCompleted).length,
    completed: appointments.filter(apt => apt.isCompleted).length,
    cancelled: appointments.filter(apt => apt.cancelled).length
  }

  // Loading state
  if (loading && appointments.length === 0) {
    return (
      <div className="w-full min-h-screen bg-gray-50 p-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-200 border-t-teal-600"></div>
          <p className="ml-4 text-gray-600 font-medium">Loading appointments...</p>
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
              {icons.appointments}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">My Appointments</h1>
              <p className="text-gray-600">Manage your patient appointments and consultations</p>
            </div>
          </div>
          <button 
            onClick={refreshAppointments}
            disabled={loading}
            className="flex items-center space-x-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200 transform hover:scale-105 disabled:opacity-50"
          >
            {icons.refresh}
            <span>{loading ? 'Loading...' : 'Refresh'}</span>
          </button>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                {icons.search}
              </div>
              <input
                type="text"
                placeholder="Search by patient name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
              />
            </div>

            {/* Status Filter */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                {icons.filter}
              </div>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors bg-white min-w-[150px]"
              >
                <option value="All">All ({statusCounts.all})</option>
                <option value="Pending">Pending ({statusCounts.pending})</option>
                <option value="Completed">Completed ({statusCounts.completed})</option>
                <option value="Cancelled">Cancelled ({statusCounts.cancelled})</option>
              </select>
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center space-x-6 text-sm text-gray-600">
              <span>Total: <span className="font-semibold text-gray-800">{statusCounts.all}</span></span>
              <span>Pending: <span className="font-semibold text-yellow-600">{statusCounts.pending}</span></span>
              <span>Completed: <span className="font-semibold text-green-600">{statusCounts.completed}</span></span>
            </div>
            {(searchTerm || filter !== 'All') && (
              <span className="text-sm text-gray-600">
                Showing {filteredAppointments.length} results
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Appointments List */}
      {loading ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6">
            <div className="animate-pulse space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4">
                  <div className="h-12 w-12 bg-gray-200 rounded-full"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                  </div>
                  <div className="h-4 bg-gray-200 rounded w-20"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
          <div className="flex justify-center mb-4">
            {icons.empty}
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            {searchTerm || filter !== 'All' ? "No appointments found" : "No appointments scheduled"}
          </h3>
          <p className="text-gray-600">
            {searchTerm || filter !== 'All' 
              ? "Try adjusting your search terms or filters" 
              : "Your appointments will appear here once patients book consultations"
            }
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Appointments List */}
          <div className="divide-y divide-gray-100">
            {currentAppointments.map((appointment) => (
              <div key={appointment._id} className="p-6 hover:bg-gray-50 transition-colors duration-150">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {/* Patient Avatar */}
                    <div className="w-12 h-12 bg-gradient-to-r from-teal-400 to-teal-600 rounded-full flex items-center justify-center text-white font-semibold">
                      {appointment.patientData?.name?.charAt(0)?.toUpperCase() || 'P'}
                    </div>
                    
                    {/* Appointment Details */}
                    <div>
                      <h3 className="font-semibold text-gray-800">
                        {appointment.patientData?.name || 'Unknown Patient'}
                      </h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <div className="flex items-center space-x-1">
                          {icons.clock}
                          <span>
                            {slotDateFormat ? slotDateFormat(appointment.slotDate) : appointment.slotDate} at {appointment.slotTime}
                          </span>
                        </div>
                        <div className="flex items-center space-x-1">
                          {icons.money}
                          <span className="font-medium text-green-600">
                            {currency}{appointment.amount}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Status and Actions */}
                  <div className="flex items-center space-x-4">
                    {/* Status Badge */}
                    <span
                      className={`px-3 py-1 text-xs font-medium rounded-full ${
                        appointment.cancelled
                          ? 'bg-red-100 text-red-700'
                          : appointment.isCompleted
                          ? 'bg-green-100 text-green-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {appointment.cancelled ? 'Cancelled' : 
                       appointment.isCompleted ? 'Completed' : 'Pending'}
                    </span>

                    {/* Action Buttons */}
                    <div className="flex space-x-2">
                      {!appointment.cancelled && !appointment.isCompleted && (
                        <button
                          onClick={() => completeAppointment(appointment._id)}
                          className="flex items-center space-x-1 px-3 py-2 text-xs bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                          title="Mark as Completed"
                        >
                          {icons.complete}
                          <span>Complete</span>
                        </button>
                      )}
                      
                      {!appointment.cancelled && (
                        <button
                          onClick={() => cancelAppointment(appointment._id)}
                          className="flex items-center space-x-1 px-3 py-2 text-xs bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                          title="Cancel Appointment"
                        >
                          {icons.cancel}
                          <span>Cancel</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="border-t border-gray-200 bg-gray-50 px-6 py-3 flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Showing {indexOfFirstAppointment + 1} to {Math.min(indexOfLastAppointment, filteredAppointments.length)} of {filteredAppointments.length} appointments
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="px-3 py-1 text-sm bg-teal-500 text-white rounded-md">
                  {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default DoctorAppointments
