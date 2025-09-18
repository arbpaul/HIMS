import React, { useContext, useEffect, useState } from 'react'
// import { PharmacistContext } from '../../context/PharmacistContext'
// import { AppContext } from '../../context/AppContext'
// import { createChart } from 'chart.js'

const PharmacyReports = () => {
  const { pToken, getReportData } = useContext(PharmacistContext)
  const { currency } = useContext(AppContext)
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)

  // useEffect(() => {
  //   if (pToken) {
  //     ;(async () => {
  //       const data = await getReportData()
  //       setReport(data)
  //       setLoading(false)
  //     })()
  //   }
  // }, [pToken, getReportData])

  if (loading) {
    return <div className="text-center py-10 text-gray-600">Loading...</div>
  }

  return (
    <div className="m-5 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-semibold text-gray-800">Reports & Analytics</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="font-medium text-gray-700 mb-4">Top Selling Medicines</h2>
          <ul className="list-disc list-inside text-sm text-gray-600 space-y-2">
            {/* {report.topMedicines.map((m) => (
              <li key={m.name}>
                {m.name}: {m.count} sales
              </li>
            ))} */}
          </ul>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="font-medium text-gray-700 mb-4">Revenue Breakdown</h2>
          <div className="text-gray-700 space-y-2 text-sm">
            <p>
              Prescription Sales: {currency}
              {report.prescriptionRevenue}
            </p>
            <p>
              OTC Sales: {currency}
              {report.otcRevenue}
            </p>
            <p className="font-semibold">
              Total: {currency}
              {report.totalRevenue}
            </p>
          </div>
        </div>
      </div>
    </div>
)
}
export default PharmacyReports
