import React, { useContext, useEffect, useState } from 'react'
import { ReceptionistContext } from '../../context/ReceptionistContext'
import { AppContext } from '../../context/AppContext'
import { toast } from 'react-toastify'

const VisitorManagement = () => {
  const { 
    rToken, 
    getVisitors, 
    addVisitor, 
    updateVisitor, 
    deleteVisitor 
  } = useContext(ReceptionistContext)
  
  const { currency } = useContext(AppContext)
  
  const [loading, setLoading] = useState(true)
  const [visitors, setVisitors] = useState([])
  const [filteredVisitors, setFilteredVisitors] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedVisitor, setSelectedVisitor] = useState(null)
  const [error, setError] = useState(null)

  // Form state
  const [visitorForm, setVisitorForm] = useState({
    name: '',
    phone: '',
    email: '',
    purpose: '',
    person_to_meet: '',
    id_type: 'Aadhar Card',
    id_number: '',
    address: '',
    company: '',
    status: 'waiting'
  })

  // Icons
  const icons = {
    visitors: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
    add: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
      </svg>
    ),
    search: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    ),
    edit: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
      </svg>
    ),
    delete: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
      </svg>
    ),
    close: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
    clock: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    refresh: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    ),
    empty: (
      <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    )
  }

  useEffect(() => {
    if (rToken) {
      loadVisitors()
    }
  }, [rToken])

  useEffect(() => {
    filterVisitors()
  }, [visitors, searchTerm, selectedStatus])

  const loadVisitors = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await getVisitors()
      if (response && response.success) {
        setVisitors(response.visitors || [])
      } else {
        setError('Failed to load visitors')
      }
    } catch (err) {
      console.error('Error loading visitors:', err)
      setError('Failed to load visitors')
    } finally {
      setLoading(false)
    }
  }

  const filterVisitors = () => {
    let filtered = [...visitors]

    if (selectedStatus !== 'all') {
      filtered = filtered.filter(visitor => visitor.status === selectedStatus)
    }

    if (searchTerm) {
      filtered = filtered.filter(visitor =>
        visitor.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        visitor.phone?.includes(searchTerm) ||
        visitor.purpose?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        visitor.person_to_meet?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    setFilteredVisitors(filtered)
  }

  const handleAddVisitor = async (e) => {
    e.preventDefault()
    
    try {
      const success = await addVisitor(visitorForm)
      if (success) {
        toast.success('Visitor added successfully')
        setShowAddModal(false)
        resetForm()
        await loadVisitors()
      }
    } catch (error) {
      console.error('Error adding visitor:', error)
      toast.error('Failed to add visitor')
    }
  }

  const handleUpdateVisitor = async (e) => {
    e.preventDefault()
    
    try {
      const success = await updateVisitor(selectedVisitor.id, visitorForm)
      if (success) {
        toast.success('Visitor updated successfully')
        setShowEditModal(false)
        setSelectedVisitor(null)
        resetForm()
        await loadVisitors()
      }
    } catch (error) {
      console.error('Error updating visitor:', error)
      toast.error('Failed to update visitor')
    }
  }

  const handleDeleteVisitor = async (visitorId) => {
    if (!window.confirm('Are you sure you want to delete this visitor?')) {
      return
    }

    try {
      const success = await deleteVisitor(visitorId)
      if (success) {
        toast.success('Visitor deleted successfully')
        await loadVisitors()
      }
    } catch (error) {
      console.error('Error deleting visitor:', error)  
      toast.error('Failed to delete visitor')
    }
  }

  const openEditModal = (visitor) => {
    setSelectedVisitor(visitor)
    setVisitorForm({
      name: visitor.name || '',
      phone: visitor.phone || '',
      email: visitor.email || '',
      purpose: visitor.purpose || '',
      person_to_meet: visitor.person_to_meet || '',
      id_type: visitor.id_type || 'Aadhar Card',
      id_number: visitor.id_number || '',
      address: visitor.address || '',
      company: visitor.company || '',
      status: visitor.status || 'waiting'
    })
    setShowEditModal(true)
  }

  const resetForm = () => {
    setVisitorForm({
      name: '',
      phone: '',
      email: '',
      purpose: '',
      person_to_meet: '',
      id_type: 'Aadhar Card',
      id_number: '',
      address: '',
      company: '',
      status: 'waiting'
    })
  }

  const getStatusBadge = (status) => {
    const statusClasses = {
      'waiting': 'bg-yellow-100 text-yellow-800',
      'met': 'bg-green-100 text-green-800',
      'left': 'bg-gray-100 text-gray-800',
      'cancelled': 'bg-red-100 text-red-800'
    }
    
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusClasses[status] || 'bg-gray-100 text-gray-800'}`}>
        {status?.charAt(0).toUpperCase() + status?.slice(1)}
      </span>
    )
  }

  // Loading state
  if (loading) {
    return (
      <div className="w-full min-h-screen bg-gray-50 p-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-200 border-t-teal-600"></div>
          <p className="ml-4 text-gray-600 font-medium">Loading visitors...</p>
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
              {icons.visitors}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Visitor Management</h1>
              <p className="text-gray-600">Manage and track all hospital visitors</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={loadVisitors}
              disabled={loading}
              className="flex items-center space-x-2 bg-gradient-to-r from-gray-500 to-gray-600 text-white px-6 py-3 rounded-lg hover:from-gray-600 hover:to-gray-700 transition-all duration-200 transform hover:scale-105 disabled:opacity-50"
            >
              {icons.refresh}
              <span>{loading ? 'Loading...' : 'Refresh'}</span>
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center space-x-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200 transform hover:scale-105"
            >
              {icons.add}
              <span>Add Visitor</span>
            </button>
          </div>
        </div>

        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-teal-500 to-teal-600 rounded-xl p-6 text-white shadow-lg mb-6">
          <h2 className="text-xl font-bold mb-2">Visitor Management System</h2>
          <p className="text-teal-100">Track, manage, and monitor all visitors entering the healthcare facility.</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 mb-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Total Visitors</h3>
          <p className="text-2xl font-bold text-teal-600">{visitors.length}</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Waiting</h3>
          <p className="text-2xl font-bold text-yellow-600">
            {visitors.filter(v => v.status === 'waiting').length}
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Currently Meeting</h3>
          <p className="text-2xl font-bold text-green-600">
            {visitors.filter(v => v.status === 'met').length}
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Left</h3>
          <p className="text-2xl font-bold text-gray-600">
            {visitors.filter(v => v.status === 'left').length}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Filter Visitors</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              {icons.search}
            </div>
            <input
              type="text"
              placeholder="Search by name, phone, purpose..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
            />
          </div>
          
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors appearance-none bg-white"
          >
            <option value="all">All Status</option>
            <option value="waiting">Waiting</option>
            <option value="met">Meeting</option>
            <option value="left">Left</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <div className="text-sm text-gray-600 flex items-center">
            Showing {filteredVisitors.length} of {visitors.length} visitors
          </div>
        </div>
      </div>

      {/* Visitors Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {filteredVisitors.length === 0 ? (
          <div className="text-center py-12">
            <div className="flex justify-center mb-4">
              {icons.empty}
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">No visitors found</h3>
            <p className="text-gray-600 mb-6">Add new visitors or adjust your filters</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200 transform hover:scale-105"
            >
              {icons.add}
              <span>Add New Visitor</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Visitor</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Purpose</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Meeting With</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredVisitors.map((visitor) => (
                  <tr key={visitor.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-gradient-to-r from-teal-400 to-teal-600 rounded-full flex items-center justify-center text-white font-semibold mr-3">
                          {visitor.name?.charAt(0)?.toUpperCase() || 'V'}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {visitor.name || 'Unknown Visitor'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {visitor.phone}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{visitor.purpose}</div>
                      {visitor.company && (
                        <div className="text-sm text-gray-500">{visitor.company}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{visitor.person_to_meet}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-1 text-sm text-gray-500">
                        {icons.clock}
                        <span>{new Date(visitor.visit_time || visitor.created_at).toLocaleTimeString()}</span>
                      </div>
                      <div className="text-xs text-gray-400">
                        {new Date(visitor.visit_time || visitor.created_at).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(visitor.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => openEditModal(visitor)}
                          className="flex items-center space-x-1 px-3 py-1 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                          title="Edit Visitor"
                        >
                          {icons.edit}
                          <span className="hidden sm:inline">Edit</span>
                        </button>
                        
                        <button
                          onClick={() => handleDeleteVisitor(visitor.id)}
                          className="flex items-center space-x-1 px-3 py-1 text-xs bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                          title="Delete Visitor"
                        >
                          {icons.delete}
                          <span className="hidden sm:inline">Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Visitor Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">Add New Visitor</h2>
              <button
                onClick={() => {
                  setShowAddModal(false)
                  resetForm()
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                {icons.close}
              </button>
            </div>
            <form onSubmit={handleAddVisitor} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                  <input
                    type="text"
                    value={visitorForm.name}
                    onChange={(e) => setVisitorForm({...visitorForm, name: e.target.value})}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number *</label>
                  <input
                    type="tel"
                    value={visitorForm.phone}
                    onChange={(e) => setVisitorForm({...visitorForm, phone: e.target.value})}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={visitorForm.email}
                    onChange={(e) => setVisitorForm({...visitorForm, email: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Company/Organization</label>
                  <input
                    type="text"
                    value={visitorForm.company}
                    onChange={(e) => setVisitorForm({...visitorForm, company: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Purpose of Visit *</label>
                  <input
                    type="text"
                    value={visitorForm.purpose}
                    onChange={(e) => setVisitorForm({...visitorForm, purpose: e.target.value})}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Person to Meet</label>
                  <input
                    type="text"
                    value={visitorForm.person_to_meet}
                    onChange={(e) => setVisitorForm({...visitorForm, person_to_meet: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">ID Type</label>
                  <select
                    value={visitorForm.id_type}
                    onChange={(e) => setVisitorForm({...visitorForm, id_type: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  >
                    <option value="Aadhar Card">Aadhar Card</option>
                    <option value="PAN Card">PAN Card</option>
                    <option value="Driving License">Driving License</option>
                    <option value="Passport">Passport</option>
                    <option value="Voter ID">Voter ID</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">ID Number</label>
                  <input
                    type="text"
                    value={visitorForm.id_number}
                    onChange={(e) => setVisitorForm({...visitorForm, id_number: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                <textarea
                  value={visitorForm.address}
                  onChange={(e) => setVisitorForm({...visitorForm, address: e.target.value})}
                  rows="2"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors resize-none"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false)
                    resetForm()
                  }}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200"
                >
                  Add Visitor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Visitor Modal */}
      {showEditModal && selectedVisitor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">Edit Visitor</h2>
              <button
                onClick={() => {
                  setShowEditModal(false)
                  setSelectedVisitor(null)
                  resetForm()
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                {icons.close}
              </button>
            </div>
            <form onSubmit={handleUpdateVisitor} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                  <input
                    type="text"
                    value={visitorForm.name}
                    onChange={(e) => setVisitorForm({...visitorForm, name: e.target.value})}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number *</label>
                  <input
                    type="tel"
                    value={visitorForm.phone}
                    onChange={(e) => setVisitorForm({...visitorForm, phone: e.target.value})}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={visitorForm.status}
                    onChange={(e) => setVisitorForm({...visitorForm, status: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  >
                    <option value="waiting">Waiting</option>
                    <option value="met">Meeting</option>
                    <option value="left">Left</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Purpose of Visit *</label>
                  <input
                    type="text"
                    value={visitorForm.purpose}
                    onChange={(e) => setVisitorForm({...visitorForm, purpose: e.target.value})}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Person to Meet</label>
                  <input
                    type="text"
                    value={visitorForm.person_to_meet}
                    onChange={(e) => setVisitorForm({...visitorForm, person_to_meet: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Company/Organization</label>
                  <input
                    type="text"
                    value={visitorForm.company}
                    onChange={(e) => setVisitorForm({...visitorForm, company: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false)
                    setSelectedVisitor(null)
                    resetForm()
                  }}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200"
                >
                  Update Visitor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default VisitorManagement
