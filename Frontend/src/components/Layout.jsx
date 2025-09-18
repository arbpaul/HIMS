// Layout.jsx
import React, { useState, useContext } from 'react'
import Navbar from './Navbar'
import Sidebar from './Sidebar'
import { AdminContext } from '../context/AdminContext'
import { DoctorContext } from '../context/DoctorContext'
import { ReceptionistContext } from '../context/ReceptionistContext'

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { aToken } = useContext(AdminContext) || {}
  const { dToken } = useContext(DoctorContext) || {}
  const { rToken } = useContext(ReceptionistContext) || {}

  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev)
  }

  const closeSidebar = () => {
    setSidebarOpen(false)
  }

  // Check if user is logged in
  const isLoggedIn = aToken || dToken || rToken

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Always show navbar */}
      <Navbar 
        onToggleSidebar={toggleSidebar} 
        sidebarOpen={sidebarOpen} 
      />
      
      {/* Only show sidebar if user is logged in */}
      {isLoggedIn && (
        <Sidebar 
          isOpen={sidebarOpen} 
          onClose={closeSidebar} 
        />
      )}
      
      {/* Main Content */}
      <div className={`transition-all duration-300 ${isLoggedIn ? 'lg:ml-64' : ''}`}>
        <div className="pt-16">
          {children}
        </div>
      </div>
    </div>
  )
}

export default Layout
