import React, { useContext, useEffect, useState } from 'react'
import { ReceptionistContext } from '../../context/ReceptionistContext'
import { AppContext } from '../../context/AppContext'
import { toast } from 'react-toastify'

const ManageAppointments = () => {
  const {
    rToken,
    getAppointments,
    appointments,
    cancelAppointment,
    rescheduleAppointment,
    bookAppointment,
    checkInPatient,
    checkOutPatient,
    getTodaysAppointments,
    getDoctorAvailability,
    sendSMSReminder,
    getAllPatients,
    patients,
    getDoctors,
    doctors
  } = useContext(ReceptionistContext)

  const { slotDateFormat, currency } = useContext(AppContext)

  const [loading, setLoading] = useState(true)
  const [filteredAppointments, setFilteredAppointments] = useState([])
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [selectedDoctor, setSelectedDoctor] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [showRescheduleModal, setShowRescheduleModal] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [doctorsList, setDoctorsList] = useState([])
  const [availableSlots, setAvailableSlots] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [loadingDoctors, setLoadingDoctors] = useState(false)
  const [appointmentsPerPage] = useState(10)
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    completed: 0,
    cancelled: 0
  })

  // New appointment form
  const [newAppointment, setNewAppointment] = useState({
    patientId: '',
    doctorId: '',
    slotDate: selectedDate,
    slotTime: '',
    appointmentType: 'OPD',
    notes: ''
  })

  // Reschedule form
  const [rescheduleData, setRescheduleData] = useState({
    newDate: '',
    newTime: ''
  })

  // Icons
  const icons = {
    appointments: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    add: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
      </svg>
    ),
    total: (
      <svg className="w-8 h-8 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    pending: (
      <svg className="w-8 h-8 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    completed: (
      <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    cancelled: (
      <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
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
    calendar: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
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
    reschedule: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    sms: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
      </svg>
    ),
    cancel: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
    refresh: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    ),
    close: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
    empty: (
      <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    )
  }

  useEffect(() => {
    if (rToken) {
      loadAppointments()
      loadPatients()
      loadDoctors()
    }
  }, [rToken])

  useEffect(() => {
    filterAppointments()
  }, [appointments, selectedDate, selectedStatus, selectedDoctor, searchTerm])

  const loadAppointments = async () => {
    try {
      setLoading(true)
      await getAppointments({ date: selectedDate })
    } catch (error) {
      console.error('Error loading appointments:', error)
      toast.error('Failed to load appointments')
    } finally {
      setLoading(false)
    }
  }

  const loadPatients = async () => {
    try {
      await getAllPatients()
    } catch (error) {
      console.error('Error loading patients:', error)
    }
  }

  const loadDoctors = async () => {
    try {
      setLoadingDoctors(true)
      const doctorsData = await getDoctors()
      setDoctorsList(doctorsData || [])
    } catch (error) {
      console.error('Error loading doctors:', error)
      toast.error('Failed to load doctors')
      setDoctorsList([])
    } finally {
      setLoadingDoctors(false)
    }
  }

  const filterAppointments = () => {
    if (!appointments) {
      setFilteredAppointments([])
      return
    }

    let filtered = [...appointments]

    if (selectedDate) {
      filtered = filtered.filter(apt => apt.slot_date === selectedDate)
    }

    if (selectedStatus !== 'all') {
      filtered = filtered.filter(apt => {
        if (selectedStatus === 'pending') return !apt.is_completed && !apt.cancelled
        if (selectedStatus === 'completed') return apt.is_completed
        if (selectedStatus === 'cancelled') return apt.cancelled
        if (selectedStatus === 'checked-in') return apt.checked_in && !apt.is_completed
        return true
      })
    }

    if (selectedDoctor !== 'all') {
      filtered = filtered.filter(apt => apt.doctor_id?.toString() === selectedDoctor)
    }

    if (searchTerm) {
      filtered = filtered.filter(apt =>
        apt.patient?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        apt.doctor?.user?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    setFilteredAppointments(filtered)
    calculateStats(filtered)
    setCurrentPage(1)
  }

  const calculateStats = (appointmentList) => {
    const total = appointmentList.length
    const pending = appointmentList.filter(apt => !apt.is_completed && !apt.cancelled).length
    const completed = appointmentList.filter(apt => apt.is_completed).length
    const cancelled = appointmentList.filter(apt => apt.cancelled).length

    setStats({ total, pending, completed, cancelled })
  }

  const handleCheckIn = async (appointmentId) => {
    try {
      const success = await checkInPatient(appointmentId)
      if (success) {
        toast.success('Patient checked in successfully')
        await loadAppointments()
      }
    } catch (error) {
      toast.error('Failed to check in patient')
    }
  }

  const handleCheckOut = async (appointmentId) => {
    try {
      const success = await checkOutPatient(appointmentId)
      if (success) {
        toast.success('Patient checked out successfully')
        await loadAppointments()
      }
    } catch (error) {
      toast.error('Failed to check out patient')
    }
  }

  const handleCancelAppointment = async (appointmentId) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return

    try {
      const success = await cancelAppointment(appointmentId)
      if (success) {
        toast.success('Appointment cancelled successfully')
        await loadAppointments()
      }
    } catch (error) {
      toast.error('Failed to cancel appointment')
    }
  }

  const handleSendReminder = async (appointmentId) => {
    try {
      const message = "Your appointment is scheduled. Please arrive 15 minutes early."
      const success = await sendSMSReminder(appointmentId, message)
      if (success) {
        toast.success('SMS reminder sent successfully')
      }
    } catch (error) {
      toast.error('Failed to send SMS reminder')
    }
  }

  const handleBookAppointment = async (e) => {
    e.preventDefault()

    try {
      const success = await bookAppointment(newAppointment)
      if (success) {
        toast.success('Appointment booked successfully')
        setShowBookingModal(false)
        setNewAppointment({
          patientId: '',
          doctorId: '',
          slotDate: selectedDate,
          slotTime: '',
          appointmentType: 'OPD',
          notes: ''
        })
        await loadAppointments()
      }
    } catch (error) {
      toast.error('Failed to book appointment')
    }
  }

  const handleReschedule = async (e) => {
    e.preventDefault()

    try {
      const success = await rescheduleAppointment(
        selectedAppointment.id,
        rescheduleData.newDate,
        rescheduleData.newTime
      )
      if (success) {
        toast.success('Appointment rescheduled successfully')
        setShowRescheduleModal(false)
        setSelectedAppointment(null)
        setRescheduleData({ newDate: '', newTime: '' })
        await loadAppointments()
      }
    } catch (error) {
      toast.error('Failed to reschedule appointment')
    }
  }

  const loadAvailableSlots = async (doctorId, date) => {
    try {
      const slots = await getDoctorAvailability(doctorId, date)
      setAvailableSlots(slots || [])
    } catch (error) {
      setAvailableSlots([])
    }
  }

  const getStatusBadge = (appointment) => {
    if (appointment.cancelled) {
      return <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">Cancelled</span>
    }
    if (appointment.is_completed) {
      return <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">Completed</span>
    }
    if (appointment.checked_in) {
      return <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">Checked In</span>
    }
    return <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">Pending</span>
  }

  // Pagination
  const indexOfLastAppointment = currentPage * appointmentsPerPage
  const indexOfFirstAppointment = indexOfLastAppointment - appointmentsPerPage
  const currentAppointments = filteredAppointments.slice(indexOfFirstAppointment, indexOfLastAppointment)
  const totalPages = Math.ceil(filteredAppointments.length / appointmentsPerPage)

  // Loading state
  if (loading && (!appointments || appointments.length === 0)) {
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
              <h1 className="text-2xl font-bold text-gray-800">Manage Appointments</h1>
              <p className="text-gray-600">Schedule, track and manage patient appointments</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={loadAppointments}
              disabled={loading}
              className="flex items-center space-x-2 bg-gradient-to-r from-gray-500 to-gray-600 text-white px-6 py-3 rounded-lg hover:from-gray-600 hover:to-gray-700 transition-all duration-200 transform hover:scale-105 disabled:opacity-50"
            >
              {icons.refresh}
              <span>{loading ? 'Loading...' : 'Refresh'}</span>
            </button>
            <button
              onClick={() => setShowBookingModal(true)}
              className="flex items-center space-x-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200 transform hover:scale-105"
            >
              {icons.add}
              <span>Book Appointment</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Total Appointments</h3>
            <div className="bg-teal-100 p-2 rounded-lg">
              {icons.total}
            </div>
          </div>
          <p className="text-3xl font-bold text-teal-600 mb-2">{stats.total}</p>
          <p className="text-xs text-teal-600">All appointments</p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Pending</h3>
            <div className="bg-yellow-100 p-2 rounded-lg">
              {icons.pending}
            </div>
          </div>
          <p className="text-3xl font-bold text-yellow-600 mb-2">{stats.pending}</p>
          <p className="text-xs text-yellow-600">Awaiting check-in</p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Completed</h3>
            <div className="bg-green-100 p-2 rounded-lg">
              {icons.completed}
            </div>
          </div>
          <p className="text-3xl font-bold text-green-600 mb-2">{stats.completed}</p>
          <p className="text-xs text-green-600">Successfully finished</p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Cancelled</h3>
            <div className="bg-red-100 p-2 rounded-lg">
              {icons.cancelled}
            </div>
          </div>
          <p className="text-3xl font-bold text-red-600 mb-2">{stats.cancelled}</p>
          <p className="text-xs text-red-600">Cancelled appointments</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Filter Appointments</h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              {icons.calendar}
            </div>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
            />
          </div>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              {icons.filter}
            </div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors appearance-none bg-white"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="checked-in">Checked In</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div>
            <select
              value={selectedDoctor}
              onChange={(e) => setSelectedDoctor(e.target.value)}
              disabled={loadingDoctors}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors appearance-none bg-white disabled:opacity-50"
            >
              <option value="all">
                {loadingDoctors ? 'Loading...' : 'All Doctors'}
              </option>
              {doctorsList.map(doctor => (
                <option key={doctor.id} value={doctor.id}>
                  Dr. {doctor.name} - {doctor.speciality}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              {icons.search}
            </div>
            <input
              type="text"
              placeholder="Search by patient or doctor name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
            />
          </div>
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
          <div className="text-sm text-gray-600">
            Showing {filteredAppointments.length} appointments
          </div>
          {(searchTerm || selectedStatus !== 'all' || selectedDoctor !== 'all') && (
            <button
              onClick={() => {
                setSearchTerm('')
                setSelectedStatus('all')
                setSelectedDoctor('all')
              }}
              className="text-sm text-teal-600 hover:text-teal-700"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Appointments Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {filteredAppointments.length === 0 ? (
          <div className="text-center py-12">
            <div className="flex justify-center mb-4">
              {icons.empty}
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">No appointments found</h3>
            <p className="text-gray-600 mb-6">No appointments match your current filters</p>
            <button
              onClick={() => setShowBookingModal(true)}
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200 transform hover:scale-105"
            >
              {icons.add}
              <span>Book New Appointment</span>
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {currentAppointments.map((appointment) => (
                    <tr key={appointment.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{appointment.slot_time}</div>
                        <div className="text-sm text-gray-500">
                          {slotDateFormat ? slotDateFormat(appointment.slot_date) : appointment.slot_date}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gradient-to-r from-teal-400 to-teal-600 rounded-full flex items-center justify-center text-white font-semibold mr-3">
                            {appointment.patient?.name?.charAt(0)?.toUpperCase() || 'P'}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {appointment.patient?.name || 'Unknown Patient'}
                            </div>
                            <div className="text-sm text-gray-500">
                              {appointment.patient?.phone}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {appointment.doctor?.user?.name || 'Unknown Doctor'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {appointment.doctor?.speciality}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-900">{appointment.type || 'OPD'}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(appointment)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          {!appointment.cancelled && !appointment.is_completed && !appointment.checked_in && (
                            <button
                              onClick={() => handleCheckIn(appointment.id)}
                              className="flex items-center space-x-1 px-3 py-1 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                              title="Check In"
                            >
                              {icons.checkIn}
                              <span>Check In</span>
                            </button>
                          )}

                          {appointment.checked_in && !appointment.is_completed && (
                            <button
                              onClick={() => handleCheckOut(appointment.id)}
                              className="flex items-center space-x-1 px-3 py-1 text-xs bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                              title="Check Out"
                            >
                              {icons.checkOut}
                              <span>Check Out</span>
                            </button>
                          )}

                          {!appointment.cancelled && !appointment.is_completed && (
                            <>
                              <button
                                onClick={() => {
                                  setSelectedAppointment(appointment)
                                  setRescheduleData({
                                    newDate: appointment.slot_date,
                                    newTime: appointment.slot_time
                                  })
                                  setShowRescheduleModal(true)
                                }}
                                className="flex items-center space-x-1 px-3 py-1 text-xs bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                                title="Reschedule"
                              >
                                {icons.reschedule}
                                <span className="hidden sm:inline">Reschedule</span>
                              </button>

                              <button
                                onClick={() => handleSendReminder(appointment.id)}
                                className="flex items-center space-x-1 px-3 py-1 text-xs bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                                title="Send SMS"
                              >
                                {icons.sms}
                                <span className="hidden sm:inline">SMS</span>
                              </button>

                              <button
                                onClick={() => handleCancelAppointment(appointment.id)}
                                className="flex items-center space-x-1 px-3 py-1 text-xs bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                                title="Cancel"
                              >
                                {icons.cancel}
                                <span className="hidden sm:inline">Cancel</span>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
          </>
        )}
      </div>

      {/* Book Appointment Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">Book New Appointment</h2>
              <button
                onClick={() => setShowBookingModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                {icons.close}
              </button>
            </div>
            <form onSubmit={handleBookAppointment} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Patient</label>
                <select
                  value={newAppointment.patientId}
                  onChange={(e) => setNewAppointment({ ...newAppointment, patientId: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                >
                  <option value="">Select Patient</option>
                  {patients?.map(patient => (
                    <option key={patient.id} value={patient.id}>{patient.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Doctor</label>
                <select
                  value={newAppointment.doctorId}
                  onChange={(e) => {
                    setNewAppointment({ ...newAppointment, doctorId: e.target.value })
                    if (e.target.value && newAppointment.slotDate) {
                      loadAvailableSlots(e.target.value, newAppointment.slotDate)
                    }
                  }}
                  required
                  disabled={loadingDoctors}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors disabled:opacity-50"
                >
                  <option value="">
                    {loadingDoctors ? 'Loading doctors...' : 'Select Doctor'}
                  </option>
                  {doctorsList.map(doctor => (
                    <option key={doctor.id} value={doctor.id}>
                      Dr. {doctor.name} - {doctor.speciality}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                <input
                  type="date"
                  value={newAppointment.slotDate}
                  onChange={(e) => {
                    setNewAppointment({ ...newAppointment, slotDate: e.target.value })
                    if (newAppointment.doctorId && e.target.value) {
                      loadAvailableSlots(newAppointment.doctorId, e.target.value)
                    }
                  }}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Time</label>
                <select
                  value={newAppointment.slotTime}
                  onChange={(e) => setNewAppointment({ ...newAppointment, slotTime: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                >
                  <option value="">Select Time</option>
                  {availableSlots.map(slot => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Appointment Type</label>
                <select
                  value={newAppointment.appointmentType}
                  onChange={(e) => setNewAppointment({ ...newAppointment, appointmentType: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                >
                  <option value="OPD">OPD</option>
                  <option value="Emergency">Emergency</option>
                  <option value="Follow-up">Follow-up</option>
                  <option value="Consultation">Consultation</option>
                </select>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowBookingModal(false)}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200"
                >
                  Book Appointment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {showRescheduleModal && selectedAppointment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">Reschedule Appointment</h2>
              <button
                onClick={() => {
                  setShowRescheduleModal(false)
                  setSelectedAppointment(null)
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                {icons.close}
              </button>
            </div>

            <div className="p-6">
              <div className="mb-6 p-4 bg-teal-50 rounded-lg border border-teal-200">
                <p className="text-sm text-teal-800 mb-1">
                  <span className="font-medium">Current:</span> {selectedAppointment.slot_date} at {selectedAppointment.slot_time}
                </p>
                <p className="text-sm font-medium text-teal-900">
                  Patient: {selectedAppointment.patient?.name}
                </p>
              </div>

              <form onSubmit={handleReschedule} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">New Date</label>
                  <input
                    type="date"
                    value={rescheduleData.newDate}
                    onChange={(e) => setRescheduleData({ ...rescheduleData, newDate: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">New Time</label>
                  <input
                    type="time"
                    value={rescheduleData.newTime}
                    onChange={(e) => setRescheduleData({ ...rescheduleData, newTime: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => {
                      setShowRescheduleModal(false)
                      setSelectedAppointment(null)
                    }}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200"
                  >
                    Reschedule
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ManageAppointments
