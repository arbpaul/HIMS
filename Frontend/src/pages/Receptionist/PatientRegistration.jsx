import React, { useContext, useState, useEffect } from 'react'
import { ReceptionistContext } from '../../context/ReceptionistContext'
import { toast } from 'react-toastify'

const PatientRegistration = () => {
  const { 
    rToken, 
    registerPatient, 
    searchPatients, 
    getAllPatients,
    patients 
  } = useContext(ReceptionistContext)

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    dob: '',
    gender: '',
    address_line1: '',
    address_line2: '',
    emergency_contact: '',
    blood_group: '',
    allergies: '',
    medical_history: ''
  })

  const [loading, setLoading] = useState(false)
  const [searchResults, setSearchResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [showDuplicateWarning, setShowDuplicateWarning] = useState(false)
  const [duplicatePatient, setDuplicatePatient] = useState(null)
  const [step, setStep] = useState(1)
  const [searchTerm, setSearchTerm] = useState('')

  // Icons
  const icons = {
    registration: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
      </svg>
    ),
    user: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
    email: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
    phone: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
      </svg>
    ),
    calendar: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    location: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    medical: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
      </svg>
    ),
    search: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    ),
    warning: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
      </svg>
    ),
    check: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
    ),
    next: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
      </svg>
    ),
    prev: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 17l-5-5m0 0l5-5m-5 5h12" />
      </svg>
    )
  }

  // Check for duplicates when email or phone changes
  useEffect(() => {
    if (form.email || form.phone) {
      checkForDuplicates()
    }
  }, [form.email, form.phone])

  const checkForDuplicates = async () => {
    if (!rToken) return

    try {
      setIsSearching(true)
      const searchTerm = form.email || form.phone
      if (searchTerm.length > 3) {
        const results = await searchPatients(searchTerm)
        if (results && results.length > 0) {
          const duplicate = results.find(p => 
            p.email === form.email || p.phone === form.phone
          )
          if (duplicate) {
            setDuplicatePatient(duplicate)
            setShowDuplicateWarning(true)
          } else {
            setShowDuplicateWarning(false)
            setDuplicatePatient(null)
          }
        } else {
          setShowDuplicateWarning(false)
          setDuplicatePatient(null)
        }
      }
    } catch (error) {
      console.error('Error checking duplicates:', error)
    } finally {
      setIsSearching(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))

    // Clear duplicate warning when user modifies email/phone
    if ((name === 'email' || name === 'phone') && showDuplicateWarning) {
      setShowDuplicateWarning(false)
      setDuplicatePatient(null)
    }
  }

  const validateStep1 = () => {
    const { name, email, phone, dob, gender } = form
    return name && email && phone && dob && gender
  }

  const validateStep2 = () => {
    const { address_line1, emergency_contact } = form
    return address_line1 && emergency_contact
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!rToken) {
      toast.error('You are not authenticated')
      return
    }

    if (showDuplicateWarning) {
      toast.error('Please resolve duplicate patient issue before proceeding')
      return
    }

    setLoading(true)

    try {
      const success = await registerPatient({
        ...form,
        address_line2: form.address_line2 || '',
        blood_group: form.blood_group || '',
        allergies: form.allergies || '',
        medical_history: form.medical_history || ''
      })

      if (success) {
        toast.success('Patient registered successfully!')
        // Reset form
        setForm({
          name: '',
          email: '',
          phone: '',
          dob: '',
          gender: '',
          address_line1: '',
          address_line2: '',
          emergency_contact: '',
          blood_group: '',
          allergies: '',
          medical_history: ''
        })
        setStep(1)
        setShowDuplicateWarning(false)
        setDuplicatePatient(null)
      } else {
        toast.error('Registration failed. Please try again.')
      }
    } catch (error) {
      console.error('Registration error:', error)
      toast.error('Registration failed. Please check your information and try again.')
    } finally {
      setLoading(false)
    }
  }

  const nextStep = () => {
    if (step === 1 && validateStep1()) {
      setStep(2)
    } else {
      toast.error('Please fill in all required fields')
    }
  }

  const prevStep = () => {
    setStep(step - 1)
  }

  const handleSearchPatients = async (searchTerm) => {
    if (!searchTerm || searchTerm.length < 2) {
      setSearchResults([])
      return
    }

    try {
      setIsSearching(true)
      const results = await searchPatients(searchTerm)
      setSearchResults(results || [])
    } catch (error) {
      console.error('Search error:', error)
      toast.error('Failed to search patients')
    } finally {
      setIsSearching(false)
    }
  }

  return (
    <div className="w-full min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="bg-teal-100 p-2 rounded-lg">
              {icons.registration}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Patient Registration</h1>
              <p className="text-gray-600">Register a new patient in the healthcare system</p>
            </div>
          </div>
        </div>

        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-teal-500 to-teal-600 rounded-xl p-6 text-white shadow-lg mb-6">
          <h2 className="text-xl font-bold mb-2">New Patient Registration</h2>
          <p className="text-teal-100">Complete the form below to register a new patient. All required information will be validated.</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div className={`flex items-center space-x-3 ${step >= 1 ? 'text-teal-600' : 'text-gray-400'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= 1 ? 'bg-teal-600 text-white' : 'bg-gray-300 text-gray-600'}`}>
                  {step > 1 ? icons.check : '1'}
                </div>
                <div>
                  <p className="font-semibold">Basic Information</p>
                  <p className="text-xs">Personal details and contact info</p>
                </div>
              </div>
              
              <div className={`flex-1 h-1 mx-6 rounded-full ${step >= 2 ? 'bg-teal-600' : 'bg-gray-300'}`}></div>
              
              <div className={`flex items-center space-x-3 ${step >= 2 ? 'text-teal-600' : 'text-gray-400'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= 2 ? 'bg-teal-600 text-white' : 'bg-gray-300 text-gray-600'}`}>
                  2
                </div>
                <div>
                  <p className="font-semibold">Additional Details</p>
                  <p className="text-xs">Address and medical information</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Duplicate Warning */}
        {showDuplicateWarning && duplicatePatient && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl shadow-sm p-6 mb-6">
            <div className="flex">
              <div className="flex-shrink-0">
                <div className="bg-amber-100 p-2 rounded-lg">
                  {icons.warning}
                </div>
              </div>
              <div className="ml-4 flex-1">
                <h3 className="text-lg font-semibold text-amber-800 mb-2">
                  Potential Duplicate Patient Found
                </h3>
                <div className="bg-white rounded-lg p-4 mb-4">
                  <p className="text-sm text-amber-700 mb-2">
                    A patient with similar information already exists:
                  </p>
                  <div className="space-y-1 text-sm">
                    <p><span className="font-medium">Name:</span> {duplicatePatient.name}</p>
                    <p><span className="font-medium">Email:</span> {duplicatePatient.email}</p>
                    <p><span className="font-medium">Phone:</span> {duplicatePatient.phone}</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowDuplicateWarning(false)}
                  className="flex items-center space-x-2 px-4 py-2 bg-amber-200 text-amber-800 rounded-lg hover:bg-amber-300 transition-colors"
                >
                  {icons.check}
                  <span>Continue Anyway</span>
                </button>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          
          {/* Step 1: Basic Information */}
          {step === 1 && (
            <div className="p-6 space-y-6">
              <div className="bg-gray-50 -m-6 p-6 mb-6 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-800 flex items-center space-x-2">
                  {icons.user}
                  <span>Basic Information</span>
                </h2>
                <p className="text-gray-600 mt-1">Enter the patient's personal and contact details</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      {icons.user}
                    </div>
                    <input
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      required
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                      placeholder="Enter patient's full name"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      {icons.email}
                    </div>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      required
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                      placeholder="Enter email address"
                    />
                  </div>
                  {isSearching && form.email && (
                    <p className="text-sm text-teal-600 mt-1 flex items-center space-x-1">
                      <div className="animate-spin rounded-full h-3 w-3 border border-teal-600 border-t-transparent"></div>
                      <span>Checking for duplicates...</span>
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      {icons.phone}
                    </div>
                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      required
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                      placeholder="Enter phone number"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date of Birth <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      {icons.calendar}
                    </div>
                    <input
                      type="date"
                      name="dob"
                      value={form.dob}
                      onChange={handleChange}
                      required
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Gender <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="gender"
                    value={form.gender}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Blood Group
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      {icons.medical}
                    </div>
                    <select
                      name="blood_group"
                      value={form.blood_group}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                    >
                      <option value="">Select Blood Group</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={nextStep}
                  disabled={!validateStep1() || showDuplicateWarning}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                    !validateStep1() || showDuplicateWarning
                      ? 'bg-gray-400 text-white cursor-not-allowed'
                      : 'bg-gradient-to-r from-teal-500 to-teal-600 text-white hover:from-teal-600 hover:to-teal-700 transform hover:scale-105'
                  }`}
                >
                  <span>Next Step</span>
                  {icons.next}
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Additional Details */}
          {step === 2 && (
            <div className="p-6 space-y-6">
              <div className="bg-gray-50 -m-6 p-6 mb-6 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-800 flex items-center space-x-2">
                  {icons.location}
                  <span>Additional Details</span>
                </h2>
                <p className="text-gray-600 mt-1">Complete the patient's address and medical information</p>
              </div>

              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address Line 1 <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      {icons.location}
                    </div>
                    <input
                      type="text"
                      name="address_line1"
                      value={form.address_line1}
                      onChange={handleChange}
                      required
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                      placeholder="Enter street address"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address Line 2
                  </label>
                  <input
                    type="text"
                    name="address_line2"
                    value={form.address_line2}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                    placeholder="Apartment, suite, etc. (optional)"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Emergency Contact <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      {icons.phone}
                    </div>
                    <input
                      type="text"
                      name="emergency_contact"
                      value={form.emergency_contact}
                      onChange={handleChange}
                      required
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                      placeholder="Emergency contact name and phone"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Known Allergies
                  </label>
                  <textarea
                    name="allergies"
                    value={form.allergies}
                    onChange={handleChange}
                    rows="3"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors resize-none"
                    placeholder="List any known allergies (optional)"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Medical History
                  </label>
                  <textarea
                    name="medical_history"
                    value={form.medical_history}
                    onChange={handleChange}
                    rows="3"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors resize-none"
                    placeholder="Brief medical history (optional)"
                  />
                </div>
              </div>

              <div className="flex justify-between pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={prevStep}
                  className="flex items-center space-x-2 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 font-medium"
                >
                  {icons.prev}
                  <span>Previous</span>
                </button>
                <button
                  type="submit"
                  disabled={loading || !validateStep2()}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                    loading || !validateStep2()
                      ? 'bg-gray-400 text-white cursor-not-allowed'
                      : 'bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 transform hover:scale-105'
                  }`}
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                      <span>Registering...</span>
                    </>
                  ) : (
                    <>
                      {icons.check}
                      <span>Register Patient</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </form>

        {/* Quick Search Section */}
        <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-800 flex items-center space-x-2">
              {icons.search}
              <span>Quick Patient Search</span>
            </h2>
            <p className="text-gray-600 mt-1">Search for existing patients to avoid duplicates</p>
          </div>
          <div className="p-6">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                {icons.search}
              </div>
              <input
                type="text"
                placeholder="Search patients by name, email, or phone..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value)
                  handleSearchPatients(e.target.value)
                }}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
              />
              {isSearching && (
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-teal-600 border-t-transparent"></div>
                </div>
              )}
            </div>
            
            {searchResults.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-medium text-gray-700 mb-3">
                  Search Results ({searchResults.length})
                </h3>
                <div className="max-h-60 overflow-y-auto space-y-3">
                  {searchResults.map((patient) => (
                    <div key={patient.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-teal-400 to-teal-600 rounded-full flex items-center justify-center text-white font-semibold">
                          {patient.name?.charAt(0)?.toUpperCase() || 'P'}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{patient.name}</p>
                          <p className="text-sm text-gray-500">{patient.email} | {patient.phone}</p>
                        </div>
                      </div>
                      <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                        Registered
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {searchTerm && searchResults.length === 0 && !isSearching && (
              <div className="mt-6 text-center py-8">
                <div className="text-gray-400 text-4xl mb-2">🔍</div>
                <p className="text-gray-500">No patients found matching "{searchTerm}"</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default PatientRegistration
