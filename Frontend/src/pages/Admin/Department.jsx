import React, { useState, useEffect, useContext } from 'react'
import { AdminContext } from '../../context/AdminContext'
import { toast } from 'react-toastify'

const Departments = () => {
  const { aToken, backendUrl } = useContext(AdminContext)
  const [departments, setDepartments] = useState([])
  const [doctors, setDoctors] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editingDept, setEditingDept] = useState(null)
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    head_doctor_id: '',
    capacity: ''
  })

  // Icons
  const icons = {
    departments: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
      </svg>
    ),
    add: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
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
    search: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    ),
    doctor: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
    bed: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    ),
    close: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
    empty: (
      <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
      </svg>
    )
  }

  // Fetch departments from API
  const fetchDepartments = async () => {
    try {
      setLoading(true)
      const response = await fetch(backendUrl + '/api/admin/departments', {
        headers: {
          atoken: aToken
        }
      })
      const data = await response.json()
      if (data.success) {
        setDepartments(data.departments)
      } else {
        toast.error(data.message || 'Failed to fetch departments')
      }
    } catch (error) {
      toast.error('Error fetching departments')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  // Fetch doctors for dropdown selection
  const fetchDoctors = async () => {
    try {
      const response = await fetch(backendUrl + '/api/admin/all-doctors', {
        headers: {
          atoken: aToken
        }
      })
      const data = await response.json()
      if (data.success) {
        setDoctors(data.doctors)
      }
    } catch (error) {
      console.error('Error fetching doctors:', error)
    }
  }

  useEffect(() => {
    if (aToken) {
      fetchDepartments()
      fetchDoctors()
    }
  }, [aToken])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    const payload = {
      name: formData.name,
      description: formData.description,
      head_doctor_id: formData.head_doctor_id || null,
      capacity: parseInt(formData.capacity) || 0
    }

    try {
      let response
      if (editingDept) {
        response = await fetch(backendUrl + `/api/admin/update-department/${editingDept.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            atoken: aToken
          },
          body: JSON.stringify(payload)
        })
      } else {
        response = await fetch(backendUrl + '/api/admin/add-department', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            atoken: aToken
          },
          body: JSON.stringify(payload)
        })
      }

      const data = await response.json()
      if (data.success) {
        toast.success(editingDept ? 'Department updated successfully!' : 'Department added successfully!')
        fetchDepartments()
        setShowModal(false)
        setEditingDept(null)
        setFormData({ name: '', description: '', head_doctor_id: '', capacity: '' })
      } else {
        toast.error(data.message || `Failed to ${editingDept ? 'update' : 'add'} department`)
      }
    } catch (error) {
      toast.error('Error submitting department data')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (dept) => {
    setEditingDept(dept)
    setFormData({
      name: dept.name,
      description: dept.description,
      head_doctor_id: dept.head_doctor_id || '',
      capacity: dept.capacity
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this department?')) return
    
    setLoading(true)
    try {
      const response = await fetch(backendUrl + `/api/admin/delete-department/${id}`, {
        method: 'DELETE',
        headers: { 
          atoken: aToken 
        }
      })
      const data = await response.json()
      if (data.success) {
        toast.success('Department deleted successfully!')
        fetchDepartments()
      } else {
        toast.error(data.message || 'Failed to delete department')
      }
    } catch (error) {
      toast.error('Error deleting department')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenModal = () => {
    setShowModal(true)
    setEditingDept(null)
    setFormData({ name: '', description: '', head_doctor_id: '', capacity: '' })
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingDept(null)
    setFormData({ name: '', description: '', head_doctor_id: '', capacity: '' })
  }

  // Filter departments based on search
  const filteredDepartments = departments.filter(dept =>
    dept.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    dept.description.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Loading state
  if (loading && departments.length === 0) {
    return (
      <div className="w-full min-h-screen bg-gray-50 p-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-200 border-t-teal-600"></div>
          <p className="ml-4 text-gray-600 font-medium">Loading departments...</p>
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
              {icons.departments}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Departments</h1>
              <p className="text-gray-600">Manage hospital departments and their information</p>
            </div>
          </div>
          <button
            onClick={handleOpenModal}
            disabled={loading}
            className="flex items-center space-x-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200 transform hover:scale-105 disabled:opacity-50"
          >
            {icons.add}
            <span>Add Department</span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              {icons.search}
            </div>
            <input
              type="text"
              placeholder="Search departments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
            />
          </div>
          
          {/* Stats */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center space-x-6 text-sm text-gray-600">
              <span>Total Departments: <span className="font-semibold text-gray-800">{departments.length}</span></span>
              <span>Total Capacity: <span className="font-semibold text-teal-600">{departments.reduce((sum, dept) => sum + (dept.capacity || 0), 0)} beds</span></span>
            </div>
            {searchTerm && (
              <span className="text-sm text-gray-600">
                Showing {filteredDepartments.length} results
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      {filteredDepartments.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
          <div className="flex justify-center mb-4">
            {icons.empty}
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            {searchTerm ? "No departments found" : "No departments added yet"}
          </h3>
          <p className="text-gray-600 mb-6">
            {searchTerm 
              ? "Try adjusting your search terms" 
              : "Add your first department to get started"
            }
          </p>
          {!searchTerm && (
            <button
              onClick={handleOpenModal}
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200 transform hover:scale-105"
            >
              {icons.add}
              <span>Add Department</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDepartments.map((dept) => (
            <div key={dept.id} className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden">
              {/* Department Header */}
              <div className="p-6 border-b border-gray-100">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-semibold text-gray-800">{dept.name}</h3>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleEdit(dept)} 
                      disabled={loading}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
                      title="Edit Department"
                    >
                      {icons.edit}
                    </button>
                    <button 
                      onClick={() => handleDelete(dept.id)} 
                      disabled={loading}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                      title="Delete Department"
                    >
                      {icons.delete}
                    </button>
                  </div>
                </div>
                <p className="text-gray-600 text-sm leading-relaxed">{dept.description}</p>
              </div>

              {/* Department Details */}
              <div className="p-6 space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="bg-blue-100 p-2 rounded-lg">
                    {icons.doctor}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">Department Head</p>
                    <p className="text-sm text-gray-600">
                      {dept.headDoctor ? dept.headDoctor.user.name : 'Not assigned'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="bg-green-100 p-2 rounded-lg">
                    {icons.bed}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">Bed Capacity</p>
                    <p className="text-sm text-gray-600">{dept.capacity} beds available</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">
                {editingDept ? 'Edit Department' : 'Add New Department'}
              </h2>
              <button
                onClick={handleCloseModal}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                {icons.close}
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Department Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  placeholder="Enter department name"
                  required
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors resize-none"
                  rows="4"
                  placeholder="Enter department description"
                  required
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Department Head
                </label>
                <select
                  value={formData.head_doctor_id}
                  onChange={(e) => setFormData({...formData, head_doctor_id: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  disabled={loading}
                >
                  <option value="">Select Doctor (Optional)</option>
                  {doctors.map(doctor => (
                    <option key={doctor._id} value={doctor._id}>
                      {doctor.name} - {doctor.speciality}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bed Capacity <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.capacity}
                  onChange={(e) => setFormData({...formData, capacity: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  placeholder="Enter bed capacity"
                  required
                  disabled={loading}
                />
              </div>

              {/* Modal Actions */}
              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <button 
                  type="submit" 
                  disabled={loading}
                  className="flex-1 flex items-center justify-center space-x-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white py-3 rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200 font-medium disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      {icons.add}
                      <span>{editingDept ? 'Update' : 'Add'} Department</span>
                    </>
                  )}
                </button>
                <button 
                  type="button" 
                  onClick={handleCloseModal}
                  disabled={loading}
                  className="flex-1 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 font-medium text-gray-700 disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Departments
