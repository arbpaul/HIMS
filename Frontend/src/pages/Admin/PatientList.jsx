import React, { useContext, useEffect, useState } from 'react'
import { AdminContext } from '../../context/AdminContext'
import { AppContext } from '../../context/AppContext'
import { toast } from 'react-toastify'

const PatientsList = () => {
  const { aToken, backendUrl } = useContext(AdminContext)
  const { calculateAge } = useContext(AppContext)
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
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
    view: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
      </svg>
    ),
    edit: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
      </svg>
    ),
    phone: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
      </svg>
    ),
    empty: (
      <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    )
  }

  // Fetch patients from MySQL API
  const fetchPatients = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${backendUrl}/api/admin/all-patients`, {
        headers: {
          atoken: aToken
        }
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      if (data.success) {
        setPatients(data.patients)
      } else {
        toast.error(data.message || 'Failed to fetch patients')
      }
    } catch (error) {
      toast.error('Error fetching patients: ' + error.message)
      console.error('Fetch patients error:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (aToken) {
      fetchPatients()
    }
  }, [])

  // Filter patients
  const filteredPatients = patients?.filter(patient => {
    const matchesSearch = patient.name?.toLowerCase().includes(search.toLowerCase()) ||
                         patient.email?.toLowerCase().includes(search.toLowerCase()) ||
                         patient.phone?.includes(search)
    const matchesGender = genderFilter === 'All' || patient.gender === genderFilter
    return matchesSearch && matchesGender
  })

  // Pagination
  const indexOfLastPatient = currentPage * patientsPerPage
  const indexOfFirstPatient = indexOfLastPatient - patientsPerPage
  const currentPatients = filteredPatients?.slice(indexOfFirstPatient, indexOfLastPatient) || []
  const totalPages = Math.ceil((filteredPatients?.length || 0) / patientsPerPage)

  const handlePatientClick = (patient) => {
    console.log('Patient clicked:', patient)
  }

  const getGenderBadgeColor = (gender) => {
    switch (gender) {
      case 'Male': return 'bg-blue-100 text-blue-800'
      case 'Female': return 'bg-pink-100 text-pink-800'
      default: return 'bg-gray-100 text-gray-800'
    }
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
              <h1 className="text-2xl font-bold text-gray-800">Patients List</h1>
              <p className="text-gray-600">Manage all registered patients</p>
            </div>
          </div>
          <button 
            onClick={fetchPatients}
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
                placeholder="Search patients by name, email, or phone..."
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
              <span>Total Patients: <span className="font-semibold text-gray-800">{patients.length}</span></span>
              <span>Male: <span className="font-semibold text-blue-600">{patients.filter(p => p.gender === 'Male').length}</span></span>
              <span>Female: <span className="font-semibold text-pink-600">{patients.filter(p => p.gender === 'Female').length}</span></span>
            </div>
            {(search || genderFilter !== 'All') && (
              <span className="text-sm text-gray-600">
                Showing {filteredPatients?.length || 0} results
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Summary Stats - Above table */}
      {!loading && patients.length > 0 && (
        <div className="mb-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Patients', value: patients.length, color: 'text-teal-600' },
            { label: 'Male Patients', value: patients.filter(p => p.gender === 'Male').length, color: 'text-blue-600' },
            { label: 'Female Patients', value: patients.filter(p => p.gender === 'Female').length, color: 'text-pink-600' },
            { label: 'Filtered Results', value: filteredPatients?.length || 0, color: 'text-green-600' }
          ].map((stat, index) => (
            <div key={index} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 text-center">
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-sm text-gray-600">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Patients Table */}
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
                  <div className="h-4 bg-gray-200 rounded w-16"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : filteredPatients?.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
          <div className="flex justify-center mb-4">
            {icons.empty}
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            {search || genderFilter !== 'All' ? "No patients found" : "No patients registered"}
          </h3>
          <p className="text-gray-600">
            {search || genderFilter !== 'All' 
              ? "Try adjusting your search terms or filters" 
              : "Patients will appear here once they register or are added to the system"
            }
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Table Header */}
          <div className="hidden lg:grid lg:grid-cols-8 bg-gray-50 px-6 py-4 text-sm font-medium text-gray-700 border-b border-gray-200">
            <span>#</span>
            <span className="col-span-2">Patient</span>
            <span>Email</span>
            <span>Age</span>
            <span>Gender</span>
            <span>Phone</span>
            <span className="text-center">Actions</span>
          </div>

          {/* Table Body */}
          <div className="divide-y divide-gray-200">
            {currentPatients.map((patient, index) => (
              <div
                key={patient.id}
                className="lg:grid lg:grid-cols-8 items-center px-6 py-4 hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => handlePatientClick(patient)}
              >
                {/* Index */}
                <div className="hidden lg:block text-center text-gray-500 font-medium">
                  {indexOfFirstPatient + index + 1}
                </div>

                {/* Patient Info */}
                <div className="col-span-2 flex items-center space-x-3 mb-3 lg:mb-0">
                  <div className="w-10 h-10 bg-gradient-to-r from-teal-400 to-teal-600 rounded-full flex items-center justify-center text-white font-semibold">
                    {patient.name?.charAt(0)?.toUpperCase() || 'P'}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{patient.name}</p>
                    <p className="text-xs text-gray-500">ID: {patient.id}</p>
                  </div>
                </div>

                {/* Email */}
                <div className="mb-3 lg:mb-0">
                  <p className="text-sm text-gray-800 font-medium lg:font-normal">{patient.email || 'N/A'}</p>
                  <p className="text-xs text-gray-400 lg:hidden">
                    Joined: {new Date(patient.created_at).toLocaleDateString()}
                  </p>
                </div>

                {/* Age */}
                <div className="mb-3 lg:mb-0 text-center">
                  <p className="font-semibold text-gray-800">
                    {patient.dob ? `${calculateAge(patient.dob)} yrs` : 'N/A'}
                  </p>
                  <p className="text-xs text-gray-400">
                    {patient.dob ? new Date(patient.dob).toLocaleDateString() : ''}
                  </p>
                </div>

                {/* Gender */}
                <div className="mb-3 lg:mb-0 text-center">
                  <span className={`px-3 py-1 text-xs font-medium rounded-full ${getGenderBadgeColor(patient.gender)}`}>
                    {patient.gender || 'Unknown'}
                  </span>
                </div>

                {/* Phone */}
                <div className="mb-3 lg:mb-0 text-center">
                  <p className="font-medium text-gray-800">{patient.phone || 'N/A'}</p>
                  {patient.phone && (
                    <a 
                      href={`tel:${patient.phone}`}
                      className="flex items-center justify-center space-x-1 text-xs text-teal-600 hover:text-teal-800 mt-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {icons.phone}
                      <span>Call</span>
                    </a>
                  )}
                </div>

                {/* Actions */}
                <div className="flex justify-center space-x-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      console.log('View patient:', patient.id)
                    }}
                    className="p-2 text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                    title="View Details"
                  >
                    {icons.view}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      console.log('Edit patient:', patient.id)
                    }}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Edit Patient"
                  >
                    {icons.edit}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="border-t border-gray-200 bg-gray-50 px-6 py-3 flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Showing {indexOfFirstPatient + 1} to {Math.min(indexOfLastPatient, filteredPatients?.length || 0)} of {filteredPatients?.length || 0} patients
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

export default PatientsList
