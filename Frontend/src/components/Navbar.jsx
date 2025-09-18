// components/Navbar.jsx
import React, { useContext } from 'react'
import { DoctorContext } from '../context/DoctorContext'
import { AdminContext } from '../context/AdminContext'
import { ReceptionistContext } from '../context/ReceptionistContext'
import { useNavigate } from 'react-router-dom'

const Navbar = ({ onToggleSidebar, sidebarOpen }) => {
  const { dToken, setDToken } = useContext(DoctorContext) || {}
  const { aToken, setAToken } = useContext(AdminContext) || {}
  const { rToken, setRToken } = useContext(ReceptionistContext) || {}
  const navigate = useNavigate()

  const logout = () => {
    if (dToken) {
      setDToken('')
      localStorage.removeItem('dToken')
      localStorage.removeItem('doctorId')
    }
    if (aToken) {
      setAToken('')
      localStorage.removeItem('aToken')
    }
    if (rToken) {
      setRToken('')
      localStorage.removeItem('rToken')
      localStorage.removeItem('receptionistId')
    }
    navigate('/')
  }

  const getCurrentRole = () => {
    if (aToken) return 'Admin'
    if (dToken) return 'Doctor'
    if (rToken) return 'Receptionist'
    return ''
  }

  return (
    <div className='fixed top-0 left-0 w-full h-16 bg-white shadow-md border-b border-gray-200 z-50 flex justify-between items-center px-4 sm:px-10'>
      
      {/* Left Side */}
      <div className='flex items-center gap-3'>
        {/* Mobile Hamburger Menu - Three Lines */}
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Toggle menu"
        >
          <div className="w-6 h-6 flex flex-col justify-center items-center">
            {sidebarOpen ? (
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <div className="space-y-1.5">
                <div className="w-6 h-0.5 bg-gray-600 rounded-full"></div>
                <div className="w-6 h-0.5 bg-gray-600 rounded-full"></div>
                <div className="w-6 h-0.5 bg-gray-600 rounded-full"></div>
              </div>
            )}
          </div>
        </button>

        {/* Logo */}
        <div 
          onClick={() => navigate('/')}
          className='flex items-center space-x-2 cursor-pointer hover:opacity-80 transition-opacity'
        >
          <div className="relative">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-teal-400 via-teal-500 to-teal-600 rounded-lg shadow-md flex items-center justify-center transform rotate-45">
              <div className="transform -rotate-45">
                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col">
            <span className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-teal-600 to-teal-800 bg-clip-text text-transparent">
              HIMS
            </span>
          </div>
        </div>

        {/* Role Badge - Desktop */}
        {getCurrentRole() && (
          <span className='hidden sm:inline-block bg-teal-100 text-teal-700 text-sm font-medium px-3 py-1 rounded-full'>
            {getCurrentRole()}
          </span>
        )}
      </div>

      {/* Right Side */}
      <div className='flex items-center gap-4'>
        {/* Mobile Role Badge */}
        {getCurrentRole() && (
          <span className='sm:hidden bg-teal-100 text-teal-700 text-xs font-medium px-2 py-1 rounded-full'>
            {getCurrentRole()}
          </span>
        )}

        {/* Logout Button */}
        <button
          onClick={logout}
          className='bg-teal-500 hover:bg-teal-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors'
        >
          Logout
        </button>
      </div>
    </div>
  )
}

export default Navbar
