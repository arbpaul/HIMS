import React, { useContext, useEffect, useState } from 'react'
import { DoctorContext } from '../../context/DoctorContext'
import { AppContext } from '../../context/AppContext'
import { NavLink, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'

const LabTests = () => {
  const { dToken, doctorId, backendUrl } = useContext(DoctorContext)
  const { currency } = useContext(AppContext)
  const { patientId } = useParams()
  
  const [tests, setTests] = useState([])
  const [loading, setLoading] = useState(true)
  const [requesting, setRequesting] = useState(false)
  const [patientInfo, setPatientInfo] = useState(null)
  const [showRequestModal, setShowRequestModal] = useState(false)
  const [selectedTest, setSelectedTest] = useState('')

  // Common lab tests
  const commonTests = [
    'Complete Blood Count (CBC)',
    'Basic Metabolic Panel',
    'Lipid Panel',
    'Liver Function Test',
    'Kidney Function Test',
    'Thyroid Function Test',
    'HbA1c (Diabetes)',
    'Vitamin D Level',
    'Vitamin B12 Level',
    'C-Reactive Protein (CRP)',
    'Erythrocyte Sedimentation Rate (ESR)',
    'Urinalysis'
  ]

  // Fetch patient lab tests
  useEffect(() => {
    let isMounted = true

    const fetchLabTests = async () => {
      if (!dToken || !doctorId || !patientId) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        const response = await fetch(`${backendUrl}/api/doctor/patient-lab-tests`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            dtoken: dToken
          },
          body: JSON.stringify({ 
            docId: doctorId, 
            patientId: parseInt(patientId) 
          })
        })

        const data = await response.json()

        if (isMounted) {
          if (data.success) {
            setTests(data.labTests || [])
            setPatientInfo(data.patient || null)
          } else {
            toast.error(data.message || 'Failed to fetch lab tests')
          }
          setLoading(false)
        }
      } catch (error) {
        if (isMounted) {
          console.error('Error fetching lab tests:', error)
          toast.error('Error fetching lab tests')
          setLoading(false)
        }
      }
    }

    fetchLabTests()

    return () => {
      isMounted = false
    }
  }, [dToken, doctorId, patientId, backendUrl])

  // Request new lab test
  const handleRequestTest = async () => {
    if (!selectedTest) {
      toast.error('Please select a lab test')
      return
    }

    if (!dToken || !doctorId || !patientId) {
      toast.error('Authentication required')
      return
    }

    try {
      setRequesting(true)
      const response = await fetch(`${backendUrl}/api/doctor/request-lab-test`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          dtoken: dToken
        },
        body: JSON.stringify({
          docId: doctorId,
          patientId: parseInt(patientId),
          testName: selectedTest,
          urgency: 'Normal'
        })
      })

      const data = await response.json()

      if (data.success) {
        const newTest = {
          id: data.labTest.id,
          _id: data.labTest.id, // Backward compatibility
          name: selectedTest,
          status: 'Pending',
          requested_at: new Date().toISOString(),
          requestedAt: new Date().toISOString(), // Backward compatibility
          urgency: 'Normal'
        }
        
        setTests(prev => [newTest, ...prev])
        setSelectedTest('')
        setShowRequestModal(false)
        toast.success('Lab test requested successfully')
      } else {
        toast.error(data.message || 'Failed to request lab test')
      }
    } catch (error) {
      console.error('Error requesting lab test:', error)
      toast.error('Error requesting lab test')
    } finally {
      setRequesting(false)
    }
  }

  if (loading) {
    return (
      <div className="m-5">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="m-5 w-full max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">Lab Tests</h1>
          {patientInfo && (
            <p className="text-gray-600 mt-1">
              Patient: <span className="font-medium">{patientInfo.name}</span>
              {patientInfo.age && <span className="ml-2">• Age: {patientInfo.age}</span>}
            </p>
          )}
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowRequestModal(true)}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition flex items-center"
          >
            <span className="text-lg mr-2">🧪</span>
            Request New Test
          </button>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Lab Tests List */}
      {tests.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <div className="text-gray-400 text-6xl mb-4">🧪</div>
          <p className="text-gray-500 text-lg">No lab tests found</p>
          <p className="text-gray-400 text-sm mt-2">
            Request the first lab test for this patient
          </p>
        </div>
      ) : (
        <div className="bg-white border rounded-lg shadow overflow-hidden">
          {/* Desktop Header */}
          <div className="hidden md:grid grid-cols-[1fr_2fr_1fr_1fr_1fr] gap-4 py-3 px-6 border-b bg-gray-50 font-medium text-gray-600 text-sm">
            <span>Date Requested</span>
            <span>Test Name</span>
            <span>Status</span>
            <span>Urgency</span>
            <span>Results</span>
          </div>

          {/* Lab Tests */}
          <div className="divide-y divide-gray-100">
            {tests.map((test) => (
              <div key={test.id || test._id} className="p-4 sm:p-6 hover:bg-gray-50 transition-colors">
                {/* Mobile Layout */}
                <div className="md:hidden space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-gray-800">{test.name}</h3>
                      <p className="text-sm text-gray-500">
                        Requested: {new Date(test.requested_at || test.requestedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 text-xs font-medium rounded-full ${
                        test.status === 'Completed'
                          ? 'bg-green-100 text-green-700'
                          : test.status === 'In Progress'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {test.status}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Urgency:</span>
                      <p className={`font-medium ${
                        test.urgency === 'Urgent' ? 'text-red-600' : 
                        test.urgency === 'ASAP' ? 'text-orange-600' : 'text-gray-800'
                      }`}>
                        {test.urgency || 'Normal'}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500">Results:</span>
                      {test.status === 'Completed' ? (
                        <NavLink 
                          to={`/lab-results/${test.id || test._id}`} 
                          className="text-blue-600 hover:underline text-sm font-medium block"
                        >
                          View Results
                        </NavLink>
                      ) : (
                        <p className="text-gray-400 text-sm">Pending</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Desktop Layout */}
                <div className="hidden md:grid grid-cols-[1fr_2fr_1fr_1fr_1fr] gap-4 items-center">
                  <div className="text-sm">
                    <p className="font-medium text-gray-800">
                      {new Date(test.requested_at || test.requestedAt).toLocaleDateString()}
                    </p>
                    <p className="text-gray-500 text-xs">
                      {new Date(test.requested_at || test.requestedAt).toLocaleTimeString()}
                    </p>
                  </div>

                  <div>
                    <p className="font-medium text-gray-800">{test.name}</p>
                    {test.notes && (
                      <p className="text-sm text-gray-500 mt-1">{test.notes}</p>
                    )}
                  </div>

                  <span
                    className={`px-3 py-1 text-xs font-medium rounded-full text-center ${
                      test.status === 'Completed'
                        ? 'bg-green-100 text-green-700'
                        : test.status === 'In Progress'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}
                  >
                    {test.status}
                  </span>

                  <span className={`text-sm font-medium ${
                    test.urgency === 'Urgent' ? 'text-red-600' : 
                    test.urgency === 'ASAP' ? 'text-orange-600' : 'text-gray-600'
                  }`}>
                    {test.urgency || 'Normal'}
                  </span>

                  <div>
                    {test.status === 'Completed' ? (
                      <NavLink 
                        to={`/lab-results/${test.id || test._id}`} 
                        className="text-blue-600 hover:underline text-sm font-medium"
                      >
                        View Results
                      </NavLink>
                    ) : (
                      <p className="text-gray-400 text-sm">Pending</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Summary Stats */}
      {tests.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-lg shadow text-center">
            <p className="text-2xl font-bold text-indigo-600">{tests.length}</p>
            <p className="text-sm text-gray-600">Total Tests</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow text-center">
            <p className="text-2xl font-bold text-yellow-600">
              {tests.filter(t => t.status === 'Pending').length}
            </p>
            <p className="text-sm text-gray-600">Pending</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow text-center">
            <p className="text-2xl font-bold text-blue-600">
              {tests.filter(t => t.status === 'In Progress').length}
            </p>
            <p className="text-sm text-gray-600">In Progress</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow text-center">
            <p className="text-2xl font-bold text-green-600">
              {tests.filter(t => t.status === 'Completed').length}
            </p>
            <p className="text-sm text-gray-600">Completed</p>
          </div>
        </div>
      )}

      {/* Request Test Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Request Lab Test</h2>
              <button 
                onClick={() => setShowRequestModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Test
                </label>
                <select
                  value={selectedTest}
                  onChange={(e) => setSelectedTest(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Choose a lab test...</option>
                  {commonTests.map((test) => (
                    <option key={test} value={test}>
                      {test}
                    </option>
                  ))}
                  <option value="Other">Other (specify in notes)</option>
                </select>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowRequestModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRequestTest}
                  disabled={requesting || !selectedTest}
                  className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                >
                  {requesting ? 'Requesting...' : 'Request Test'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default LabTests
