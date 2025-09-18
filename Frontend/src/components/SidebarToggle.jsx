// SidebarToggle.jsx - Animated Version
import React from 'react'

const SidebarToggle = ({ isOpen, onToggle }) => {
  return (
    <button
      onClick={onToggle}
      className="lg:hidden fixed top-4 left-4 z-50 p-3 rounded-lg bg-white shadow-lg border border-gray-200 hover:bg-gray-50 transition-all duration-200 active:scale-95"
      aria-label="Toggle navigation menu"
    >
      <div className="w-6 h-6 flex flex-col justify-center items-center">
        <div className="relative">
          {/* Top line */}
          <div className={`w-6 h-0.5 bg-gray-600 rounded-full transition-all duration-300 ${
            isOpen ? 'rotate-45 translate-y-2' : ''
          }`}></div>
          
          {/* Middle line */}
          <div className={`w-6 h-0.5 bg-gray-600 rounded-full transition-all duration-300 mt-1.5 ${
            isOpen ? 'opacity-0' : 'opacity-100'
          }`}></div>
          
          {/* Bottom line */}
          <div className={`w-6 h-0.5 bg-gray-600 rounded-full transition-all duration-300 mt-1.5 ${
            isOpen ? '-rotate-45 -translate-y-2' : ''
          }`}></div>
        </div>
      </div>
    </button>
  )
}

export default SidebarToggle
