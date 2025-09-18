import React, { useContext, useEffect, useState } from 'react'
import { PharmacistContext } from '../../context/PharmacistContext'
import { AppContext } from '../../context/AppContext'
import { assets } from '../../assets/assets'

const PharmacyDashboard = () => {
  const { pToken, getDashboardStats } = useContext(PharmacistContext)
  const { currency } = useContext(AppContext)
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (pToken) {
      ;(async () => {
        const data = await getDashboardStats()
        setStats(data)
        setLoading(false)
      })()
    }
  }, [pToken, getDashboardStats])

  if (loading) {
    return <div className="text-center py-10 text-gray-600">Loading dashboard...</div>
  }

  return (
    <div className="m-5 space-y-6">
      <h1 className="text-2xl font-semibold text-gray-800">Pharmacy Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[
          {
            icon: assets.inventory_icon,
            label: 'Total Inventory',
            value: stats.totalItems
          },
          {
            icon: assets.prescription_icon,
            label: 'Prescriptions',
            value: stats.prescriptions
          },
          {
            icon: assets.sales_icon,
            label: 'Sales Today',
            value: `${currency} ${stats.salesToday}`
          }
        ].map(({ icon, label, value }) => (
          <div
            key={label}
            className="flex items-center gap-4 bg-white p-5 rounded-lg shadow hover:shadow-md transition"
          >
            <img src={icon} alt={label} className="w-12 h-12" />
            <div>
              <p className="text-2xl font-semibold text-gray-700">{value}</p>
              <p className="text-gray-500">{label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default PharmacyDashboard
