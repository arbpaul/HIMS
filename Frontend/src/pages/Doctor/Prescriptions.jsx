import React, { useContext, useEffect, useState } from 'react'
import { DoctorContext } from '../../context/DoctorContext'
import { AppContext } from '../../context/AppContext'
import { toast } from 'react-toastify'

const Prescriptions = () => {
  const { dToken, doctorId, backendUrl } = useContext(DoctorContext)
  const { currency } = useContext(AppContext)
  
  const [loading, setLoading] = useState(true)
  const [prescriptions, setPrescriptions] = useState([])
  const [filter, setFilter] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [prescriptionsPerPage] = useState(10)

  // Icons
  const icons = {
    prescriptions: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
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
    print: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
      </svg>
    ),
    pills: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
      </svg>
    ),
    clock: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    patient: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
    add: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
      </svg>
    ),
    empty: (
      <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    )
  }

  // Fetch prescriptions from API
  useEffect(() => {
    let isMounted = true

    const fetchPrescriptions = async () => {
      if (!dToken || !doctorId) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        const response = await fetch(`${backendUrl}/api/doctor/prescriptions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            dtoken: dToken
          },
          body: JSON.stringify({ 
            docId: doctorId,
            limit: 100
          })
        })

        const data = await response.json()

        if (isMounted) {
          if (data.success) {
            setPrescriptions(data.prescriptions || [])
          } else {
            toast.error(data.message || 'Failed to fetch prescriptions')
          }
          setLoading(false)
        }
      } catch (error) {
        if (isMounted) {
          console.error('Error fetching prescriptions:', error)
          toast.error('Error fetching prescriptions')
          setLoading(false)
        }
      }
    }

    fetchPrescriptions()

    return () => {
      isMounted = false
    }
  }, [dToken, doctorId, backendUrl])

  // Refresh prescriptions
  const refreshPrescriptions = async () => {
    if (!dToken || !doctorId) return
    
    try {
      setLoading(true)
      const response = await fetch(`${backendUrl}/api/doctor/prescriptions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          dtoken: dToken
        },
        body: JSON.stringify({ 
          docId: doctorId,
          limit: 100
        })
      })

      const data = await response.json()

      if (data.success) {
        setPrescriptions(data.prescriptions || [])
        toast.success('Prescriptions refreshed successfully')
      } else {
        toast.error(data.message || 'Failed to fetch prescriptions')
      }
    } catch (error) {
      console.error('Error fetching prescriptions:', error)
      toast.error('Error fetching prescriptions')
    } finally {
      setLoading(false)
    }
  }

  // Filter and search prescriptions
  const filteredPrescriptions = prescriptions.filter(prescription => {
    const matchesFilter = (() => {
      if (filter === 'All') return true
      if (filter === 'Recent') {
        const oneWeekAgo = new Date()
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
        return new Date(prescription.created_at) >= oneWeekAgo
      }
      return true
    })()

    const matchesSearch = prescription.patient?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         prescription.medications?.some(med => 
                           med.medication_name?.toLowerCase().includes(searchTerm.toLowerCase())
                         )
    
    return matchesFilter && matchesSearch
  })

  // Pagination
  const indexOfLastPrescription = currentPage * prescriptionsPerPage
  const indexOfFirstPrescription = indexOfLastPrescription - prescriptionsPerPage
  const currentPrescriptions = filteredPrescriptions.slice(indexOfFirstPrescription, indexOfLastPrescription)
  const totalPages = Math.ceil(filteredPrescriptions.length / prescriptionsPerPage)

  // Calculate statistics
  const stats = {
    total: prescriptions.length,
    recent: prescriptions.filter(p => {
      const oneWeekAgo = new Date()
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
      return new Date(p.created_at) >= oneWeekAgo
    }).length,
    totalMedications: prescriptions.reduce((total, p) => total + (p.medications?.length || 0), 0)
  }

  // Print prescription
  const handlePrint = (prescription) => {
    const printContent = `
      <html>
        <head>
          <title>Prescription - ${prescription.patient?.name}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; color: #374151; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #14B8A6; padding-bottom: 20px; }
            .patient-info { margin-bottom: 20px; }
            .medications { margin-bottom: 20px; }
            .medication-item { margin-bottom: 10px; padding: 10px; border: 1px solid #E5E7EB; border-radius: 5px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Medical Prescription</h1>
            <p>Date: ${new Date(prescription.created_at).toLocaleDateString()}</p>
          </div>
          
          <div class="patient-info">
            <h3>Patient Information</h3>
            <p><strong>Name:</strong> ${prescription.patient?.name || 'N/A'}</p>
            <p><strong>Email:</strong> ${prescription.patient?.email || 'N/A'}</p>
          </div>

          <div class="medications">
            <h3>Prescribed Medications</h3>
            ${prescription.medications?.map(med => `
              <div class="medication-item">
                <p><strong>${med.medication_name}</strong></p>
                <p>Dosage: ${med.dosage || 'N/A'}</p>
                <p>Instructions: ${med.instructions || 'N/A'}</p>
              </div>
            `).join('') || '<p>No medications listed</p>'}
          </div>

          ${prescription.notes ? `
            <div>
              <h3>Notes</h3>
              <p>${prescription.notes}</p>
            </div>
          ` : ''}
        </body>
      </html>
    `

    const newWindow = window.open('', '_blank')
    newWindow.document.write(printContent)
    newWindow.document.close()
    newWindow.print()
  }

  // Loading state
  if (loading && prescriptions.length === 0) {
    return (
      <div className="w-full min-h-screen bg-gray-50 p-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-200 border-t-teal-600"></div>
          <p className="ml-4 text-gray-600 font-medium">Loading prescriptions...</p>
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
              {icons.prescriptions}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Prescriptions</h1>
              <p className="text-gray-600">Manage your patient prescriptions and medications</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => window.location.href = '/create-prescription'}
              className="flex items-center space-x-2 bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 transform hover:scale-105"
            >
              {icons.add}
              <span>New Prescription</span>
            </button>
            <button 
              onClick={refreshPrescriptions}
              disabled={loading}
              className="flex items-center space-x-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200 transform hover:scale-105 disabled:opacity-50"
            >
              {icons.refresh}
              <span>{loading ? 'Loading...' : 'Refresh'}</span>
            </button>
          </div>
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
                placeholder="Search by patient name or medication..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
              />
            </div>

            {/* Filter */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                {icons.filter}
              </div>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors bg-white min-w-[180px]"
              >
                <option value="All">All Prescriptions</option>
                <option value="Recent">Recent (7 days)</option>
              </select>
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center space-x-6 text-sm text-gray-600">
              <span>Total: <span className="font-semibold text-gray-800">{stats.total}</span></span>
              <span>Recent: <span className="font-semibold text-green-600">{stats.recent}</span></span>
              <span>Medications: <span className="font-semibold text-blue-600">{stats.totalMedications}</span></span>
            </div>
            {(searchTerm || filter !== 'All') && (
              <span className="text-sm text-gray-600">
                Showing {filteredPrescriptions.length} results
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Summary Stats - Above table */}
      {!loading && prescriptions.length > 0 && (
        <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm text-center">
            <p className="text-3xl font-bold text-teal-600 mb-2">{stats.total}</p>
            <p className="text-sm font-medium text-gray-600">Total Prescriptions</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm text-center">
            <p className="text-3xl font-bold text-green-600 mb-2">{stats.recent}</p>
            <p className="text-sm font-medium text-gray-600">This Week</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm text-center sm:col-span-2 lg:col-span-1">
            <p className="text-3xl font-bold text-blue-600 mb-2">{stats.totalMedications}</p>
            <p className="text-sm font-medium text-gray-600">Total Medications</p>
          </div>
        </div>
      )}

      {/* Prescriptions List */}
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
      ) : filteredPrescriptions.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
          <div className="flex justify-center mb-4">
            {icons.empty}
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            {searchTerm || filter !== 'All' ? "No prescriptions found" : "No prescriptions created yet"}
          </h3>
          <p className="text-gray-600 mb-6">
            {searchTerm || filter !== 'All' 
              ? "Try adjusting your search terms or filters" 
              : "Your prescriptions will appear here once you create them for patients"
            }
          </p>
          {!searchTerm && filter === 'All' && (
            <button
              onClick={() => window.location.href = '/create-prescription'}
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200 transform hover:scale-105"
            >
              {icons.add}
              <span>Create Prescription</span>
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Table Header - Desktop */}
          <div className="hidden lg:grid lg:grid-cols-6 bg-gray-50 px-6 py-4 text-sm font-medium text-gray-700 border-b border-gray-200">
            <span>Date</span>
            <span>Patient</span>
            <span className="col-span-2">Medications</span>
            <span>Status</span>
            <span className="text-center">Actions</span>
          </div>

          {/* Prescriptions List */}
          <div className="divide-y divide-gray-200">
            {currentPrescriptions.map((prescription) => (
              <div
                key={prescription.id}
                className="lg:grid lg:grid-cols-6 items-center px-6 py-4 hover:bg-gray-50 transition-colors"
              >
                {/* Date */}
                <div className="mb-3 lg:mb-0">
                  <div className="flex items-center space-x-2">
                    {icons.clock}
                    <div>
                      <p className="font-medium text-gray-800 text-sm">
                        {new Date(prescription.created_at).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(prescription.created_at).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Patient */}
                <div className="mb-3 lg:mb-0">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-gradient-to-r from-teal-400 to-teal-600 rounded-full flex items-center justify-center text-white font-semibold text-xs">
                      {prescription.patient?.name?.charAt(0)?.toUpperCase() || 'P'}
                    </div>
                    <div>
                      <p className="font-medium text-gray-800 text-sm">
                        {prescription.patient?.name || 'Unknown Patient'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {prescription.patient?.email || 'No email'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Medications */}
                <div className="col-span-2 mb-3 lg:mb-0">
                  <div className="space-y-2">
                    {prescription.medications && prescription.medications.length > 0 ? (
                      <>
                        {prescription.medications.slice(0, 2).map((med, index) => (
                          <div key={index} className="flex items-center space-x-2">
                            {icons.pills}
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-800">{med.medication_name}</p>
                              <p className="text-xs text-gray-500">{med.dosage}</p>
                            </div>
                          </div>
                        ))}
                        {prescription.medications.length > 2 && (
                          <p className="text-xs text-gray-500 ml-6">
                            +{prescription.medications.length - 2} more medications
                          </p>
                        )}
                      </>
                    ) : (
                      <div className="flex items-center space-x-2">
                        {icons.pills}
                        <p className="text-sm text-gray-500">No medications listed</p>
                      </div>
                    )}
                    
                    {prescription.notes && (
                      <p className="text-xs text-gray-500 ml-6 truncate">
                        Notes: {prescription.notes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Status */}
                <div className="mb-3 lg:mb-0 text-center">
                  <span className="px-3 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full">
                    Active
                  </span>
                </div>

                {/* Actions */}
                <div className="flex justify-center space-x-2">
                  <button 
                    className="flex items-center space-x-1 px-3 py-2 text-xs bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
                    title="View Details"
                  >
                    {icons.view}
                    <span className="hidden sm:inline">View</span>
                  </button>
                  <button 
                    onClick={() => handlePrint(prescription)}
                    className="flex items-center space-x-1 px-3 py-2 text-xs bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                    title="Print Prescription"
                  >
                    {icons.print}
                    <span className="hidden sm:inline">Print</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="border-t border-gray-200 bg-gray-50 px-6 py-3 flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Showing {indexOfFirstPrescription + 1} to {Math.min(indexOfLastPrescription, filteredPrescriptions.length)} of {filteredPrescriptions.length} prescriptions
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

export default Prescriptions
