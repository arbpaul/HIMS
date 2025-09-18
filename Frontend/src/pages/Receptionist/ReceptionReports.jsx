import React, { useContext, useEffect, useState } from 'react'
import { ReceptionistContext } from '../../context/ReceptionistContext'
import { AppContext } from '../../context/AppContext'

const ReceptionReports = () => {
  const { rToken, getReportData } = useContext(ReceptionistContext)
  const { currency } = useContext(AppContext)
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (rToken) {
      ;(async () => {
        const data = await getReportData()
        setReport(data)
        setLoading(false)
      })()
    }
  }, [rToken, getReportData])

  if (loading) {
    return <div className="text-center py-10 text-gray-600">Loading reports...</div>
  }

  return (
    <div className="m-5 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-semibold text-gray-800">Reports & Analytics</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="font-medium text-gray-700 mb-4">Daily Appointments</h2>
          <p className="text-3xl font-bold text-gray-800">{report.dailyAppointments}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="font-medium text-gray-700 mb-4">Revenue Collected</h2>
          <p className="text-3xl font-bold text-green-600">
            {currency}
            {report.revenue}
          </p>
        </div>
      </div>
    </div>
)
}
export default ReceptionReports
