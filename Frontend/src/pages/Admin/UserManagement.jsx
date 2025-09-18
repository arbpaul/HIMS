import React, { useState, useContext, useEffect, useRef } from 'react'
import { AdminContext } from '../../context/AdminContext'
import { toast } from 'react-toastify'

const UserManagement = () => {
  const { aToken, backendUrl } = useContext(AdminContext)
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedRole, setSelectedRole] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [usersPerPage] = useState(10)
  const hasFetched = useRef(false)

  // Icons (same as before)
  const icons = {
    users: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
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
    empty: (
      <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
      </svg>
    )
  }

  // Fetch users from MySQL API
  const fetchUsers = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${backendUrl}/api/admin/users`, {
        headers: { atoken: aToken }
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      if (data.success) {
        setUsers(data.users)
      } else {
        toast.error(data.message || 'Failed to fetch users')
      }
    } catch (error) {
      toast.error('Error fetching users: ' + error.message)
      console.error('Fetch users error:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (aToken && !hasFetched.current) {
      fetchUsers()
      hasFetched.current = true
      console.log('useEffect called', aToken)
    }
  }, [])

  // Filter and search users
  const filteredUsers = users?.filter(user => {
    const matchesRole = selectedRole === 'All' || user.role === selectedRole
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesRole && matchesSearch
  })

  // Pagination
  const indexOfLastUser = currentPage * usersPerPage
  const indexOfFirstUser = indexOfLastUser - usersPerPage
  const currentUsers = filteredUsers?.slice(indexOfFirstUser, indexOfLastUser) || []
  const totalPages = Math.ceil((filteredUsers?.length || 0) / usersPerPage)

  const handleRoleChange = async (userId, newRole) => {
    try {
      const response = await fetch(`${backendUrl}/api/admin/users/${userId}/role`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          atoken: aToken
        },
        body: JSON.stringify({ role: newRole })
      })

      const data = await response.json()
      if (data.success) {
        toast.success('User role updated successfully!')
        fetchUsers()
      } else {
        toast.error(data.message || 'Failed to update user role')
      }
    } catch (error) {
      toast.error('Failed to update user role')
      console.error('Update role error:', error)
    }
  }

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return
    }

    try {
      const response = await fetch(`${backendUrl}/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { atoken: aToken }
      })

      const data = await response.json()
      if (data.success) {
        toast.success('User deleted successfully!')
        fetchUsers()
      } else {
        toast.error(data.message || 'Failed to delete user')
      }
    } catch (error) {
      toast.error('Failed to delete user')
      console.error('Delete user error:', error)
    }
  }

  const handleToggleStatus = async (userId, currentStatus) => {
    try {
      const response = await fetch(`${backendUrl}/api/admin/users/${userId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          atoken: aToken
        },
        body: JSON.stringify({ is_active: !currentStatus })
      })

      const data = await response.json()
      if (data.success) {
        toast.success(`User ${!currentStatus ? 'activated' : 'deactivated'} successfully!`)
        fetchUsers()
      } else {
        toast.error(data.message || 'Failed to update user status')
      }
    } catch (error) {
      toast.error('Failed to update user status')
      console.error('Toggle status error:', error)
    }
  }

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'Admin': return 'bg-red-100 text-red-800'
      case 'Doctor': return 'bg-blue-100 text-blue-800'
      case 'Receptionist': return 'bg-green-100 text-green-800'
      case 'Pharmacist': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  // Loading state
  if (loading && users.length === 0) {
    return (
      <div className="w-full min-h-screen bg-gray-50 p-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-200 border-t-teal-600"></div>
          <p className="ml-4 text-gray-600 font-medium">Loading users...</p>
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
              {icons.users}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">User Management</h1>
              <p className="text-gray-600">Manage system users and their roles</p>
            </div>
          </div>
          <button 
            onClick={fetchUsers}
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
                placeholder="Search users by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
              />
            </div>

            {/* Role Filter */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                {icons.filter}
              </div>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors bg-white min-w-[200px]"
              >
                <option value="All">All Roles ({users.length})</option>
                <option value="Admin">Admin ({users.filter(u => u.role === 'Admin').length})</option>
                <option value="Doctor">Doctor ({users.filter(u => u.role === 'Doctor').length})</option>
                <option value="Receptionist">Receptionist ({users.filter(u => u.role === 'Receptionist').length})</option>
                <option value="Pharmacist">Pharmacist ({users.filter(u => u.role === 'Pharmacist').length})</option>
              </select>
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center space-x-6 text-sm text-gray-600">
              <span>Total Users: <span className="font-semibold text-gray-800">{users.length}</span></span>
              <span>Active: <span className="font-semibold text-green-600">{users.filter(u => u.is_active).length}</span></span>
              <span>Inactive: <span className="font-semibold text-red-600">{users.filter(u => !u.is_active).length}</span></span>
            </div>
            {(searchTerm || selectedRole !== 'All') && (
              <span className="text-sm text-gray-600">
                Showing {filteredUsers?.length || 0} results
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Summary Stats - MOVED HERE */}
      {!loading && users.length > 0 && (
        <div className="mb-6 grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { label: 'Total Users', value: users.length, color: 'text-teal-600' },
            { label: 'Admins', value: users.filter(u => u.role === 'Admin').length, color: 'text-red-600' },
            { label: 'Doctors', value: users.filter(u => u.role === 'Doctor').length, color: 'text-blue-600' },
            { label: 'Receptionists', value: users.filter(u => u.role === 'Receptionist').length, color: 'text-green-600' },
            { label: 'Active Users', value: users.filter(u => u.is_active).length, color: 'text-purple-600' }
          ].map((stat, index) => (
            <div key={index} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 text-center">
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-sm text-gray-600">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Users Table */}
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
      ) : filteredUsers?.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
          <div className="flex justify-center mb-4">
            {icons.empty}
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            {searchTerm || selectedRole !== 'All' ? "No users found" : "No users in the system"}
          </h3>
          <p className="text-gray-600">
            {searchTerm || selectedRole !== 'All' 
              ? "Try adjusting your search terms or filters" 
              : "Users will appear here once they are added to the system"
            }
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Table Header */}
          <div className="hidden lg:grid lg:grid-cols-7 bg-gray-50 px-6 py-4 text-sm font-medium text-gray-700 border-b border-gray-200">
            <span>User</span>
            <span>Email</span>
            <span>Role</span>
            <span>Status</span>
            <span>Phone</span>
            <span>Joined</span>
            <span className="text-center">Actions</span>
          </div>

          {/* Table Body */}
          <div className="divide-y divide-gray-200">
            {currentUsers.map((user) => (
              <div
                key={user.id}
                className="lg:grid lg:grid-cols-7 items-center px-6 py-4 hover:bg-gray-50 transition-colors"
              >
                {/* User Info */}
                <div className="flex items-center space-x-3 mb-3 lg:mb-0">
                  <div className="w-10 h-10 bg-gradient-to-r from-teal-400 to-teal-600 rounded-full flex items-center justify-center text-white font-semibold">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{user.name}</p>
                    <p className="text-xs text-gray-500">ID: {user.id}</p>
                  </div>
                </div>

                {/* Email */}
                <div className="mb-3 lg:mb-0">
                  <p className="text-sm text-gray-800 font-medium lg:font-normal">{user.email}</p>
                  <span className="lg:hidden text-xs text-gray-500">Email</span>
                </div>

                {/* Role */}
                <div className="mb-3 lg:mb-0">
                  <select
                    value={user.role}
                    onChange={(e) => handleRoleChange(user.id, e.target.value)}
                    className={`px-3 py-1 text-xs font-medium rounded-full border-0 focus:ring-2 focus:ring-teal-500 ${getRoleBadgeColor(user.role)}`}
                    disabled={loading}
                  >
                    <option value="Admin">Admin</option>
                    <option value="Doctor">Doctor</option>
                    <option value="Receptionist">Receptionist</option>
                    <option value="Pharmacist">Pharmacist</option>
                  </select>
                </div>

                {/* Status */}
                <div className="mb-3 lg:mb-0">
                  <button
                    onClick={() => handleToggleStatus(user.id, user.is_active)}
                    disabled={loading}
                    className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                      user.is_active 
                        ? 'bg-green-100 text-green-800 hover:bg-green-200' 
                        : 'bg-red-100 text-red-800 hover:bg-red-200'
                    } disabled:opacity-50`}
                  >
                    {user.is_active ? 'Active' : 'Inactive'}
                  </button>
                </div>

                {/* Phone */}
                <div className="mb-3 lg:mb-0">
                  <p className="text-sm text-gray-600">{user.phone || 'Not provided'}</p>
                </div>

                {/* Joined Date */}
                <div className="mb-3 lg:mb-0">
                  <p className="text-sm text-gray-600">
                    {new Date(user.created_at).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-gray-400 lg:hidden">
                    {new Date(user.created_at).toLocaleTimeString()}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex justify-center lg:justify-center space-x-2">
                  <button 
                    onClick={() => handleDeleteUser(user.id)}
                    disabled={loading}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                    title="Delete User"
                  >
                    {icons.delete}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="border-t border-gray-200 bg-gray-50 px-6 py-3 flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Showing {indexOfFirstUser + 1} to {Math.min(indexOfLastUser, filteredUsers?.length || 0)} of {filteredUsers?.length || 0} users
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

export default UserManagement
