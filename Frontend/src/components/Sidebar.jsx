// Sidebar.jsx
import React, { useContext, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { AdminContext } from '../context/AdminContext'
import { DoctorContext } from '../context/DoctorContext'
import { ReceptionistContext } from '../context/ReceptionistContext'

const Sidebar = ({ isOpen, onClose }) => {
  const { aToken } = useContext(AdminContext) || {}
  const { dToken } = useContext(DoctorContext) || {}
  const { rToken } = useContext(ReceptionistContext) || {}

  // Prevent body scroll when sidebar is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  // Menu items based on role
  const getMenuItems = () => {
    if (aToken) {
      return [
        { name: 'Dashboard', path: '/admin-dashboard' },
        { name: 'Add Doctor', path: '/add-doctor' },
        { name: 'Doctors List', path: '/doctor-list' },
        { name: 'Patients List', path: '/patients-list' },
        { name: 'Settings', path: '/admin-settings' },
      ]
    } else if (dToken) {
      return [
        { name: 'Dashboard', path: '/doctor-dashboard' },
        { name: 'Appointments', path: '/doctor-appointments' },
        { name: 'My Patients', path: '/my-patients' },
        { name: 'Profile', path: '/doctor-profile' },
      ]
    } else if (rToken) {
      return [
        { name: 'Dashboard', path: '/reception-dashboard' },
        { name: 'Patient Registration', path: '/patient-registration' },
        { name: 'Appointments', path: '/manage-appointments' },
        { name: 'Billing', path: '/reception-billing' },
      ]
    }
    return []
  }

  const menuItems = getMenuItems()

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed top-0 left-0 bottom-0 z-50 
        w-80 lg:w-64
        bg-white shadow-xl border-r border-gray-200 
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'} 
        lg:translate-x-0 lg:top-16 lg:z-30
        overflow-y-auto
      `}>
        
        {/* Mobile Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 lg:hidden">
          <h2 className="text-lg font-semibold text-gray-800">Menu</h2>
          <button 
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Menu Items */}
        <div className="p-4">
          <nav className="space-y-2">
            {menuItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => {
                  // Close sidebar on mobile when item clicked
                  if (window.innerWidth < 1024) {
                    onClose()
                  }
                }}
                className={({ isActive }) =>
                  `block px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-teal-500 text-white'
                      : 'text-gray-700 hover:bg-teal-50 hover:text-teal-700'
                  }`
                }
              >
                {item.name}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
    </>
  )
}

export default Sidebar
