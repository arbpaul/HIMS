import React, { useContext, useEffect, useState } from 'react'
import { PharmacistContext } from '../../context/PharmacistContext'
import { NavLink } from 'react-router-dom'

const PharmacistPrescriptions = () => {
  const { pToken, getPrescriptions, prescriptions, fulfillPrescription } =
    useContext(PharmacistContext)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (pToken) {
      ;(async () => {
        await getPrescriptions()
        setLoading(false)
      })()
    }
  }, [pToken, getPrescriptions])

  const handleFulfill = async (id) => {
    await fulfillPrescription(id)
    setLoading(true)
    await getPrescriptions()
    setLoading(false)
  }

  if (loading) {
    return <div className="text-center py-10 text-gray-600">Loading...</div>
  }

  return (
    <div className="m-5 max-w-6xl mx-auto space-y-4">
      <h1 className="text-2xl font-semibold text-gray-800">Prescriptions</h1>
      {prescriptions.length === 0 ? (
        <p className="text-gray-500">No prescriptions to fulfill.</p>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <div className="grid grid-cols-[1fr_2fr_1fr_1fr] gap-4 px-6 py-3 bg-gray-50 border-b sticky top-0">
            <span className="text-sm font-medium text-gray-600">Date</span>
            <span className="text-sm font-medium text-gray-600">Patient</span>
            <span className="text-sm font-medium text-gray-600">Status</span>
            <span className="text-sm font-medium text-gray-600">Actions</span>
          </div>
          {prescriptions.map((rx) => (
            <div
              key={rx._id}
              className="grid grid-cols-[1fr_2fr_1fr_1fr] gap-4 px-6 py-4 items-center hover:bg-gray-50 transition"
            >
              <span className="text-gray-700">
                {new Date(rx.date).toLocaleDateString()}
              </span>
              <NavLink
                to={`/patients/${rx.patientId}`}
                className="font-medium text-indigo-600 hover:underline"
              >
                {rx.patientName}
              </NavLink>
              <span
                className={`px-2 py-1 text-xs font-medium rounded-full ${
                  rx.fulfilled
                    ? 'bg-green-100 text-green-600'
                    : 'bg-yellow-100 text-yellow-600'
                }`}
              >
                {rx.fulfilled ? 'Fulfilled' : 'Pending'}
              </span>
              {!rx.fulfilled && (
                <button
                  onClick={() => handleFulfill(rx._id)}
                  className="px-3 py-1 text-white bg-indigo-600 rounded hover:bg-indigo-700 transition text-xs"
                >
                  Fulfill
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default PharmacistPrescriptions
