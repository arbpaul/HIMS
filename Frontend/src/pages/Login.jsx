import React, { useContext, useState, useEffect } from 'react'
import { AppContext } from '../context/AppContext'
import { AdminContext } from '../context/AdminContext'
import { DoctorContext } from '../context/DoctorContext'
import { ReceptionistContext } from '../context/ReceptionistContext'
import axios from 'axios'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import himsLoginImg from '../assets/hims_login.png'

const Login = () => {
  const [userType, setUserType] = useState('Admin')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)

  const navigate = useNavigate()
  const { backendUrl } = useContext(AppContext)
  const { setAToken } = useContext(AdminContext)
  const { setDToken, setDoctorId } = useContext(DoctorContext)
  const { setRToken, setReceptionistId } = useContext(ReceptionistContext)

  const userTypes = [
    { value: 'Admin', label: 'Admin' },
    { value: 'Doctor', label: 'Doctor' },
    { value: 'Receptionist', label: 'Receptionist' }
  ]

  const handleSubmit = async e => {
    e.preventDefault()
    try {
      let endpoint = ''
      if (userType === 'Admin') endpoint = '/api/admin/login'
      else if (userType === 'Doctor') endpoint = '/api/doctor/login'
      else if (userType === 'Receptionist') endpoint = '/api/receptionist/login'

      const { data } = await axios.post(backendUrl + endpoint, { 
        email: username, 
        password 
      })
      
      if (!data.success) {
        toast.error(data.message)
        return
      }

      if (userType === 'Admin') {
        localStorage.setItem('aToken', data.token)
        setAToken(data.token)
        toast.success('Admin login successful')
        navigate('/admin-dashboard')
      } else if (userType === 'Doctor') {
        localStorage.setItem('dToken', data.token)
        localStorage.setItem('doctorId', data.doctor.id)
        setDToken(data.token)
        setDoctorId(data.doctor.id)
        toast.success('Doctor login successful')
        navigate('/doctor-dashboard')
      } else {
        localStorage.setItem('rToken', data.token)
        localStorage.setItem('receptionistId', data.receptionist.id)
        setRToken(data.token)
        setReceptionistId(data.receptionist.id)
        toast.success('Receptionist login successful')
        navigate('/receptionist-dashboard')
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    }
  }

  useEffect(() => {
    // Redirect if already logged in
    if (localStorage.getItem('aToken') && userType === 'Admin') {
      navigate('/admin-dashboard')
    }
    if (localStorage.getItem('dToken') && userType === 'Doctor') {
      navigate('/doctor-dashboard')
    }
    if (localStorage.getItem('rToken') && userType === 'Receptionist') {
      navigate('/receptionist-dashboard')
    }
  }, [userType])

  return (
    <div className="min-h-screen bg-gradient-to-r from-gray-50 to-blue-50 flex">
      {/* Left Panel - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Enhanced HIMS Logo */}
          <div className="flex flex-col items-center justify-center mb-12">
            <div className="flex items-center space-x-3 mb-4">
              {/* Medical Heart Icon */}
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-br from-teal-400 via-teal-500 to-teal-600 rounded-xl shadow-lg flex items-center justify-center transform rotate-45">
                  <div className="transform -rotate-45">
                    <svg
                      className="w-6 h-6 text-white"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                  </div>
                </div>
                {/* Subtle glow effect */}
                <div className="absolute inset-0 w-12 h-12 bg-teal-400 rounded-xl opacity-20 blur-sm"></div>
              </div>
              
              {/* HIMS Text */}
              <div className="flex flex-col">
                <span className="text-3xl font-bold bg-gradient-to-r from-teal-600 to-teal-800 bg-clip-text text-transparent">
                  HIMS
                </span>
                <span className="text-xs text-gray-500 font-medium tracking-wider uppercase">
                  Healthcare Information System
                </span>
              </div>
            </div>
          </div>

          {/* Sign In Header */}
          <h1 className="text-xl font-semibold text-gray-800 mb-8 text-center">
            SIGN IN
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* User Type Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-full px-4 py-3 text-left bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 flex items-center justify-between shadow-sm"
              >
                <span className="text-gray-700">
                  {userTypes.find(type => type.value === userType)?.label || 'Employee'}
                </span>
                <svg
                  className={`w-5 h-5 text-teal-500 transition-transform ${
                    isDropdownOpen ? 'rotate-180' : ''
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* Dropdown Menu */}
              {isDropdownOpen && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg">
                  {userTypes.map((type) => (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => {
                        setUserType(type.value)
                        setIsDropdownOpen(false)
                      }}
                      className="w-full px-4 py-3 text-left hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg transition-colors"
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Username Field */}
            <div>
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
                className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 placeholder-gray-400 shadow-sm"
              />
            </div>

            {/* Password Field */}
            <div>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 placeholder-gray-400 shadow-sm"
              />
            </div>

            {/* Login Button */}
            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-medium rounded-lg shadow-lg transition-all duration-200 transform hover:scale-[1.02]"
            >
              Login
            </button>

            {/* Forgot Password */}
            <div className="text-center">
              <button
                type="button"
                className="text-sm text-gray-600 hover:text-teal-600 transition-colors"
              >
                {/* Forgot Password? */}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Right Panel - Medical Professional Image */}
      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden h-screen">
        <img
          src={himsLoginImg}
          alt="Medical Professional"
          className="w-full h-full object-cover"
          style={{ height: '100vh', width: '100%' }}
        />
        {/* Optional gradient overlay */}
        {/* <div className="absolute inset-0 bg-gradient-to-r from-teal-500/20 to-blue-500/20"></div> */}
      </div>
    </div>
  )
}

export default Login
