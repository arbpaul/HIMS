import React, { useContext, useEffect, useState } from 'react'
import { PharmacistContext } from '../../context/PharmacistContext'
import { AppContext } from '../../context/AppContext'

const PharmacyBilling = () => {
  const { pToken, getInvoices, invoices } = useContext(PharmacistContext)
  const { currency } = useContext(AppContext)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (pToken) {
      ;(async () => {
        await getInvoices()
        setLoading(false)
      })()
    }
  }, [pToken, getInvoices])

  if (loading) {
    return <div className="text-center py-10 text-gray-600">Loading...</div>
  }

  return (
    <div className="m-5 max-w-6xl mx-auto space-y-4">
      <h1 className="text-2xl font-semibold text-gray-800">Billing & Invoices</h1>
      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <div className="grid grid-cols-[1fr_2fr_1fr_1fr] gap-4 px-6 py-3 bg-gray-50 border-b sticky top-0">
          <span className="text-sm font-medium text-gray-600">Invoice ID</span>
          <span className="text-sm font-medium text-gray-600">Patient</span>
          <span className="text-sm font-medium text-gray-600">Amount</span>
          <span className="text-sm font-medium text-gray-600">Status</span>
        </div>
        {invoices.map((inv) => (
          <div
            key={inv._id}
            className="grid grid-cols-[1fr_2fr_1fr_1fr] gap-4 px-6 py-4 items-center hover:bg-gray-50 transition"
          >
            <span className="text-gray-700 font-mono">
              #{inv._id.slice(0, 8)}
            </span>
            <span className="text-gray-700">{inv.patientName}</span>
            <span className="text-gray-700">
              {currency}
              {inv.amount}
            </span>
            <span
              className={`px-2 py-1 text-xs font-medium rounded-full ${
                inv.status === 'Paid'
                  ? 'bg-green-100 text-green-600'
                  : 'bg-yellow-100 text-yellow-600'
              }`}
            >
              {inv.status}
            </span>
          </div>
        ))}
      </div>
    </div>
)
}
export default PharmacyBilling
