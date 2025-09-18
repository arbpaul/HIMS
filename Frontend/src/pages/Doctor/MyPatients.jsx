import React, { useContext, useEffect, useState } from 'react'
import { DoctorContext } from '../../context/DoctorContext'
import { AppContext } from '../../context/AppContext'
import { toast } from 'react-toastify'

const MyPatients = () => {
  const { dToken, doctorId, backendUrl } = useContext(DoctorContext)
  const { currency } = useContext(AppContext)
  
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [patients, setPatients] = useState([])
  const [genderFilter, setGenderFilter] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)
  const [patientsPerPage] = useState(10)

  // Icons
  const icons = {
    patients: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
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
    phone: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
      </svg>
    ),
    email: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
    calendar: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    user: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
    empty: (
      <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    )
  }

  // Calculate age from date of birth
  const calculateAge = (dob) => {
    if (!dob) return 'N/A'
    const today = new Date()
    const birthDate = new Date(dob)
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    return age
  }

  // Fetch patients from API
  useEffect(() => {
    let isMounted = true

    const fetchPatients = async () => {
      if (!dToken || !doctorId) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        const response = await fetch(`${backendUrl}/api/doctor/patients`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            dtoken: dToken
          },
          body: JSON.stringify({ 
            docId: doctorId,
            search: search,
            limit: 100
          })
        })

        const data = await response.json()

        if (isMounted) {
          if (data.success) {
            setPatients(data.patients || [])
          } else {
            toast.error(data.message || 'Failed to fetch patients')
          }
          setLoading(false)
        }
      } catch (error) {
        if (isMounted) {
          console.error('Error fetching patients:', error)
          toast.error('Error fetching patients')
          setLoading(false)
        }
      }
    }

    const timeoutId = setTimeout(() => {
      fetchPatients()
    }, 300)

    return () => {
      isMounted = false
      clearTimeout(timeoutId)
    }
  }, [dToken, doctorId, backendUrl, search])

  // Refresh patients
  const refreshPatients = async () => {
    if (!dToken || !doctorId) return
    
    try {
      setLoading(true)
      const response = await fetch(`${backendUrl}/api/doctor/patients`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          dtoken: dToken
        },
        body: JSON.stringify({ 
          docId: doctorId,
          search: search,
          limit: 100
        })
      })

      const data = await response.json()

      if (data.success) {
        setPatients(data.patients || [])
        toast.success('Patients list refreshed successfully')
      } else {
        toast.error(data.message || 'Failed to fetch patients')
      }
    } catch (error) {
      console.error('Error fetching patients:', error)
      toast.error('Error fetching patients')
    } finally {
      setLoading(false)
    }
  }

  // Filter patients
  const filteredPatients = patients.filter(patient => {
    const matchesSearch = patient.name.toLowerCase().includes(search.toLowerCase()) ||
                         patient.email?.toLowerCase().includes(search.toLowerCase()) ||
                         patient.phone?.includes(search)
    const matchesGender = genderFilter === 'All' || patient.gender === genderFilter
    return matchesSearch && matchesGender
  })

  // Pagination
  const indexOfLastPatient = currentPage * patientsPerPage
  const indexOfFirstPatient = indexOfLastPatient - patientsPerPage
  const currentPatients = filteredPatients.slice(indexOfFirstPatient, indexOfLastPatient)
  const totalPages = Math.ceil(filteredPatients.length / patientsPerPage)

  // Get statistics
  const stats = {
    total: patients.length,
    male: patients.filter(p => p.gender === 'Male').length,
    female: patients.filter(p => p.gender === 'Female').length,
    recent: patients.filter(p => p.lastVisit && 
      new Date(p.lastVisit) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).length
  }

  // Loading state
  if (loading && patients.length === 0) {
    return (
      <div className="w-full min-h-screen bg-gray-50 p-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-200 border-t-teal-600"></div>
          <p className="ml-4 text-gray-600 font-medium">Loading patients...</p>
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
              {icons.patients}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">My Patients</h1>
              <p className="text-gray-600">Manage your patient records and information</p>
            </div>
          </div>
          <button 
            onClick={refreshPatients}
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
                placeholder="Search by name, email, or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="block w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
              />
            </div>

            {/* Gender Filter */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                {icons.filter}
              </div>
              <select
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value)}
                className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors bg-white min-w-[150px]"
              >
                <option value="All">All Genders</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center space-x-6 text-sm text-gray-600">
              <span>Total Patients: <span className="font-semibold text-gray-800">{stats.total}</span></span>
              <span>Male: <span className="font-semibold text-blue-600">{stats.male}</span></span>
              <span>Female: <span className="font-semibold text-pink-600">{stats.female}</span></span>
            </div>
            {(search || genderFilter !== 'All') && (
              <span className="text-sm text-gray-600">
                Showing {filteredPatients.length} results
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Summary Stats - Above table */}
      {!loading && patients.length > 0 && (
        <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm text-center">
            <p className="text-3xl font-bold text-teal-600 mb-2">{stats.total}</p>
            <p className="text-sm font-medium text-gray-600">Total Patients</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm text-center">
            <p className="text-3xl font-bold text-blue-600 mb-2">{stats.male}</p>
            <p className="text-sm font-medium text-gray-600">Male Patients</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm text-center">
            <p className="text-3xl font-bold text-pink-600 mb-2">{stats.female}</p>
            <p className="text-sm font-medium text-gray-600">Female Patients</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm text-center">
            <p className="text-3xl font-bold text-green-600 mb-2">{stats.recent}</p>
            <p className="text-sm font-medium text-gray-600">Recent Visits (30d)</p>
          </div>
        </div>
      )}

      {/* Patients List */}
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
      ) : filteredPatients.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
          <div className="flex justify-center mb-4">
            {icons.empty}
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            {search || genderFilter !== 'All' ? "No patients found" : "No patients yet"}
          </h3>
          <p className="text-gray-600">
            {search || genderFilter !== 'All' 
              ? "Try adjusting your search terms or filters" 
              : "Your patients will appear here once they book appointments with you"
            }
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Table Header - Desktop */}
          <div className="hidden lg:grid lg:grid-cols-7 bg-gray-50 px-6 py-4 text-sm font-medium text-gray-700 border-b border-gray-200">
            <span>#</span>
            <span className="col-span-2">Patient</span>
            <span>Age</span>
            <span>Gender</span>
            <span>Contact</span>
            <span>Last Visit</span>
          </div>

          {/* Patients List */}
          <div className="divide-y divide-gray-200">
            {currentPatients.map((patient, index) => (
              <div
                key={patient._id || patient.id}
                className="lg:grid lg:grid-cols-7 items-center px-6 py-4 hover:bg-gray-50 transition-colors"
              >
                {/* Index */}
                <div className="hidden lg:block text-center text-gray-500 font-medium">
                  {indexOfFirstPatient + index + 1}
                </div>

                {/* Patient Info */}
                <div className="col-span-2 flex items-center space-x-3 mb-3 lg:mb-0">
                  <div className="w-10 h-10 bg-gradient-to-r from-teal-400 to-teal-600 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                    {patient.name?.charAt(0)?.toUpperCase() || 'P'}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{patient.name}</p>
                    <p className="text-sm text-gray-500 lg:hidden">
                      {calculateAge(patient.dob)} years • {patient.gender || 'N/A'}
                    </p>
                  </div>
                </div>

                {/* Age - Desktop */}
                <div className="hidden lg:block text-center">
                  <p className="font-medium text-gray-800">{calculateAge(patient.dob)}</p>
                </div>

                {/* Gender - Desktop */}
                <div className="hidden lg:block text-center">
                  <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                    patient.gender === 'Male' ? 'bg-blue-100 text-blue-800' :
                    patient.gender === 'Female' ? 'bg-pink-100 text-pink-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {patient.gender || 'N/A'}
                  </span>
                </div>

                {/* Contact Info */}
                <div className="mb-3 lg:mb-0">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2 text-sm">
                      {icons.email}
                      <span className="text-gray-600 truncate">{patient.email || 'N/A'}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm">
                      {icons.phone}
                      <span className="text-gray-600">{patient.phone || 'N/A'}</span>
                    </div>
                  </div>
                </div>

                {/* Last Visit */}
                <div className="text-center">
                  <div className="flex items-center justify-center space-x-1 text-sm">
                    {icons.calendar}
                    <span className="text-gray-600">
                      {patient.lastVisit 
                        ? new Date(patient.lastVisit).toLocaleDateString()
                        : 'No visits'
                      }
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    {patient.appointmentCount || 0} appointment{(patient.appointmentCount || 0) !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="border-t border-gray-200 bg-gray-50 px-6 py-3 flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Showing {indexOfFirstPatient + 1} to {Math.min(indexOfLastPatient, filteredPatients.length)} of {filteredPatients.length} patients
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

export default MyPatients
