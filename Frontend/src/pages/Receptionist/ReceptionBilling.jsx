import React, { useContext, useEffect, useState } from 'react'
import { ReceptionistContext } from '../../context/ReceptionistContext'
import { AppContext } from '../../context/AppContext'
import { toast } from 'react-toastify'

const ReceptionBilling = () => {
  const { 
    rToken, 
    getBilling, 
    bills, 
    generateBill, 
    processPayment,
    getAllPatients,
    patients,
    getAppointments,
    appointments
  } = useContext(ReceptionistContext)
  
  const { currency } = useContext(AppContext)
  
  const [loading, setLoading] = useState(true)
  const [filteredBills, setFilteredBills] = useState([])
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [selectedPatient, setSelectedPatient] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [showGenerateBillModal, setShowGenerateBillModal] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [selectedBill, setSelectedBill] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [billsPerPage] = useState(10)
  const [stats, setStats] = useState({
    totalBills: 0,
    pendingAmount: 0,
    paidAmount: 0,
    totalRevenue: 0
  })

  // Generate Bill Form
  const [billForm, setBillForm] = useState({
    appointmentId: '',
    patientId: '',
    services: [
      { name: 'Consultation Fee', amount: 500, quantity: 1 }
    ],
    discount: 0,
    tax: 18,
    notes: ''
  })

  // Payment Form
  const [paymentForm, setPaymentForm] = useState({
    billId: '',
    paymentMethod: 'Cash',
    paidAmount: 0,
    paymentReference: ''
  })

  // Icons
  const icons = {
    billing: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    add: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
      </svg>
    ),
    totalBills: (
      <svg className="w-8 h-8 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    pending: (
      <svg className="w-8 h-8 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    paid: (
      <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    revenue: (
      <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    search: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    ),
    filter: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.414A1 1 0 013 6.707V4z" />
      </svg>
    ),
    calendar: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    print: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
      </svg>
    ),
    payment: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    ),
    view: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
      </svg>
    ),
    close: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
    refresh: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    ),
    empty: (
      <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    trending: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
      </svg>
    )
  }

  useEffect(() => {
    if (rToken) {
      loadBillingData()
      loadPatients()
      loadAppointments()
    }
  }, [rToken])

  useEffect(() => {
    filterBills()
  }, [bills, selectedDate, selectedStatus, selectedPatient, searchTerm])

  const loadBillingData = async () => {
    try {
      setLoading(true)
      await getBilling({
        date: selectedDate,
        status: selectedStatus !== 'all' ? selectedStatus : undefined
      })
    } catch (error) {
      console.error('Error loading billing data:', error)
      toast.error('Failed to load billing data')
    } finally {
      setLoading(false)
    }
  }

  const loadPatients = async () => {
    try {
      await getAllPatients()
    } catch (error) {
      console.error('Error loading patients:', error)
    }
  }

  const loadAppointments = async () => {
    try {
      await getAppointments({ status: 'completed' })
    } catch (error) {
      console.error('Error loading appointments:', error)
    }
  }

  const filterBills = () => {
    if (!bills) {
      setFilteredBills([])
      return
    }

    let filtered = [...bills]

    if (selectedDate) {
      filtered = filtered.filter(bill => 
        bill.created_at.startsWith(selectedDate)
      )
    }

    if (selectedStatus !== 'all') {
      filtered = filtered.filter(bill => 
        bill.payment_status.toLowerCase() === selectedStatus.toLowerCase()
      )
    }

    if (selectedPatient !== 'all') {
      filtered = filtered.filter(bill => 
        bill.patient_id?.toString() === selectedPatient
      )
    }

    if (searchTerm) {
      filtered = filtered.filter(bill =>
        bill.bill_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bill.patient?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    setFilteredBills(filtered)
    calculateStats(filtered)
    setCurrentPage(1)
  }

  const calculateStats = (billList) => {
    const totalBills = billList.length
    const pendingBills = billList.filter(bill => bill.payment_status === 'Pending')
    const paidBills = billList.filter(bill => bill.payment_status === 'Paid')
    
    const pendingAmount = pendingBills.reduce((sum, bill) => sum + parseFloat(bill.total_amount || 0), 0)
    const paidAmount = paidBills.reduce((sum, bill) => sum + parseFloat(bill.total_amount || 0), 0)
    const totalRevenue = billList.reduce((sum, bill) => sum + parseFloat(bill.total_amount || 0), 0)

    setStats({
      totalBills,
      pendingAmount,
      paidAmount,
      totalRevenue
    })
  }

  const handleGenerateBill = async (e) => {
    e.preventDefault()
    
    try {
      const billData = {
        appointmentId: billForm.appointmentId,
        services: billForm.services,
        discount: billForm.discount,
        tax: billForm.tax,
        notes: billForm.notes
      }

      const result = await generateBill(billData)
      if (result.success) {
        toast.success('Bill generated successfully')
        setShowGenerateBillModal(false)
        setBillForm({
          appointmentId: '',
          patientId: '',
          services: [
            { name: 'Consultation Fee', amount: 500, quantity: 1 }
          ],
          discount: 0,
          tax: 18,
          notes: ''
        })
        await loadBillingData()
      }
    } catch (error) {
      console.error('Error generating bill:', error)
      toast.error('Failed to generate bill')
    }
  }

  const handleProcessPayment = async (e) => {
    e.preventDefault()
    
    try {
      const success = await processPayment(paymentForm)
      if (success) {
        toast.success('Payment processed successfully')
        setShowPaymentModal(false)
        setSelectedBill(null)
        setPaymentForm({
          billId: '',
          paymentMethod: 'Cash',
          paidAmount: 0,
          paymentReference: ''
        })
        await loadBillingData()
      }
    } catch (error) {
      console.error('Error processing payment:', error)
      toast.error('Failed to process payment')
    }
  }

  const addService = () => {
    setBillForm({
      ...billForm,
      services: [...billForm.services, { name: '', amount: 0, quantity: 1 }]
    })
  }

  const removeService = (index) => {
    const newServices = billForm.services.filter((_, i) => i !== index)
    setBillForm({ ...billForm, services: newServices })
  }

  const updateService = (index, field, value) => {
    const newServices = [...billForm.services]
    newServices[index][field] = value
    setBillForm({ ...billForm, services: newServices })
  }

  const calculateBillTotal = () => {
    const subtotal = billForm.services.reduce((sum, service) => 
      sum + (parseFloat(service.amount || 0) * parseInt(service.quantity || 1)), 0
    )
    const discountAmount = (subtotal * parseFloat(billForm.discount || 0)) / 100
    const taxableAmount = subtotal - discountAmount
    const taxAmount = (taxableAmount * parseFloat(billForm.tax || 0)) / 100
    return taxableAmount + taxAmount
  }

  const getStatusBadge = (status) => {
    const statusClasses = {
      'Pending': 'bg-yellow-100 text-yellow-800',
      'Paid': 'bg-green-100 text-green-800',
      'Partial': 'bg-blue-100 text-blue-800',
      'Cancelled': 'bg-red-100 text-red-800'
    }
    
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusClasses[status] || 'bg-gray-100 text-gray-800'}`}>
        {status}
      </span>
    )
  }

  const printBill = (bill) => {
    const printContent = `
      <html>
        <head>
          <title>Bill #${bill.bill_number}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; color: #374151; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #14B8A6; padding-bottom: 20px; }
            .header h1 { color: #14B8A6; margin: 0; }
            .bill-details { margin-bottom: 20px; }
            .services-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
            .services-table th, .services-table td { border: 1px solid #D1D5DB; padding: 12px; text-align: left; }
            .services-table th { background-color: #F3F4F6; font-weight: bold; }
            .total-section { text-align: right; margin-top: 20px; }
            .total-row { background-color: #EFF6FF; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>HIMS - Healthcare Information System</h1>
            <h2>Invoice #${bill.bill_number}</h2>
            <p>Generated on: ${new Date().toLocaleDateString()}</p>
          </div>
          
          <div class="bill-details">
            <h3>Bill Information</h3>
            <p><strong>Patient:</strong> ${bill.patient?.name || 'N/A'}</p>
            <p><strong>Date:</strong> ${new Date(bill.created_at).toLocaleDateString()}</p>
            <p><strong>Status:</strong> ${bill.payment_status}</p>
          </div>

          <table class="services-table">
            <thead>
              <tr>
                <th>Service</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Consultation Fee</td>
                <td>${currency}${bill.consultation_fee || 0}</td>
              </tr>
              ${bill.lab_charges > 0 ? `<tr><td>Lab Charges</td><td>${currency}${bill.lab_charges}</td></tr>` : ''}
              ${bill.medicine_charges > 0 ? `<tr><td>Medicine Charges</td><td>${currency}${bill.medicine_charges}</td></tr>` : ''}
              ${bill.other_charges > 0 ? `<tr><td>Other Charges</td><td>${currency}${bill.other_charges}</td></tr>` : ''}
              <tr class="total-row">
                <td><strong>Total Amount</strong></td>
                <td><strong>${currency}${bill.total_amount}</strong></td>
              </tr>
            </tbody>
          </table>

          <div class="total-section">
            <p><strong>Paid Amount: ${currency}${bill.paid_amount || 0}</strong></p>
            <p><strong>Balance: ${currency}${(parseFloat(bill.total_amount) - parseFloat(bill.paid_amount || 0)).toFixed(2)}</strong></p>
          </div>
        </body>
      </html>
    `

    const newWindow = window.open('', '_blank')
    newWindow.document.write(printContent)
    newWindow.document.close()
    newWindow.print()
  }

  // Pagination
  const indexOfLastBill = currentPage * billsPerPage
  const indexOfFirstBill = indexOfLastBill - billsPerPage
  const currentBills = filteredBills.slice(indexOfFirstBill, indexOfLastBill)
  const totalPages = Math.ceil(filteredBills.length / billsPerPage)

  // Loading state
  if (loading && (!bills || bills.length === 0)) {
    return (
      <div className="w-full min-h-screen bg-gray-50 p-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-200 border-t-teal-600"></div>
          <p className="ml-4 text-gray-600 font-medium">Loading billing data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="bg-teal-100 p-2 rounded-lg">
              {icons.billing}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Billing & Invoices</h1>
              <p className="text-gray-600">Manage patient bills, payments, and financial records</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={loadBillingData}
              disabled={loading}
              className="flex items-center space-x-2 bg-gradient-to-r from-gray-500 to-gray-600 text-white px-6 py-3 rounded-lg hover:from-gray-600 hover:to-gray-700 transition-all duration-200 transform hover:scale-105 disabled:opacity-50"
            >
              {icons.refresh}
              <span>{loading ? 'Loading...' : 'Refresh'}</span>
            </button>
            <button
              onClick={() => setShowGenerateBillModal(true)}
              className="flex items-center space-x-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200 transform hover:scale-105"
            >
              {icons.add}
              <span>Generate Bill</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Total Bills</h3>
            <div className="bg-teal-100 p-2 rounded-lg">
              {icons.totalBills}
            </div>
          </div>
          <p className="text-3xl font-bold text-teal-600 mb-2">{stats.totalBills}</p>
          <div className="flex items-center space-x-2">
            {icons.trending}
            <p className="text-xs text-teal-600">All generated bills</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Pending Amount</h3>
            <div className="bg-yellow-100 p-2 rounded-lg">
              {icons.pending}
            </div>
          </div>
          <p className="text-3xl font-bold text-yellow-600 mb-2">{currency}{stats.pendingAmount.toFixed(2)}</p>
          <div className="flex items-center space-x-2">
            {icons.trending}
            <p className="text-xs text-yellow-600">Outstanding payments</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Paid Amount</h3>
            <div className="bg-green-100 p-2 rounded-lg">
              {icons.paid}
            </div>
          </div>
          <p className="text-3xl font-bold text-green-600 mb-2">{currency}{stats.paidAmount.toFixed(2)}</p>
          <div className="flex items-center space-x-2">
            {icons.trending}
            <p className="text-xs text-green-600">Collected payments</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-600 text-sm font-medium">Total Revenue</h3>
            <div className="bg-blue-100 p-2 rounded-lg">
              {icons.revenue}
            </div>
          </div>
          <p className="text-3xl font-bold text-blue-600 mb-2">{currency}{stats.totalRevenue.toFixed(2)}</p>
          <div className="flex items-center space-x-2">
            {icons.trending}
            <p className="text-xs text-blue-600">Total billing amount</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Filter Bills</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              {icons.calendar}
            </div>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
            />
          </div>
          
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              {icons.filter}
            </div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors appearance-none bg-white"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="partial">Partial</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div>
            <select
              value={selectedPatient}
              onChange={(e) => setSelectedPatient(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors appearance-none bg-white"
            >
              <option value="all">All Patients</option>
              {patients?.map(patient => (
                <option key={patient.id} value={patient.id}>{patient.name}</option>
              ))}
            </select>
          </div>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              {icons.search}
            </div>
            <input
              type="text"
              placeholder="Search by bill number or patient..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
            />
          </div>
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
          <div className="text-sm text-gray-600">
            Showing {filteredBills.length} bills
          </div>
          {(searchTerm || selectedStatus !== 'all' || selectedPatient !== 'all' || selectedDate) && (
            <button
              onClick={() => {
                setSearchTerm('')
                setSelectedStatus('all')
                setSelectedPatient('all')
                setSelectedDate('')
              }}
              className="text-sm text-teal-600 hover:text-teal-700"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Bills Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {filteredBills.length === 0 ? (
          <div className="text-center py-12">
            <div className="flex justify-center mb-4">
              {icons.empty}
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">No bills found</h3>
            <p className="text-gray-600 mb-6">No bills match your current filters</p>
            <button
              onClick={() => setShowGenerateBillModal(true)}
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200 transform hover:scale-105"
            >
              {icons.add}
              <span>Generate New Bill</span>
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bill #</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Paid</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Balance</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {currentBills.map((bill) => (
                    <tr key={bill.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-mono font-medium text-gray-900">
                          #{bill.bill_number}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gradient-to-r from-teal-400 to-teal-600 rounded-full flex items-center justify-center text-white font-semibold mr-3">
                            {bill.patient?.name?.charAt(0)?.toUpperCase() || 'P'}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {bill.patient?.name || 'Unknown Patient'}
                            </div>
                            <div className="text-sm text-gray-500">
                              {bill.patient?.phone}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {new Date(bill.created_at).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {currency}{parseFloat(bill.total_amount || 0).toFixed(2)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-green-600">
                          {currency}{parseFloat(bill.paid_amount || 0).toFixed(2)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-red-600">
                          {currency}{(parseFloat(bill.total_amount || 0) - parseFloat(bill.paid_amount || 0)).toFixed(2)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(bill.payment_status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => printBill(bill)}
                            className="flex items-center space-x-1 px-3 py-1 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            title="Print Bill"
                          >
                            {icons.print}
                            <span className="hidden sm:inline">Print</span>
                          </button>
                          
                          {bill.payment_status === 'Pending' && (
                            <button
                              onClick={() => {
                                setSelectedBill(bill)
                                setPaymentForm({
                                  billId: bill.id,
                                  paymentMethod: 'Cash',
                                  paidAmount: parseFloat(bill.total_amount || 0),
                                  paymentReference: ''
                                })
                                setShowPaymentModal(true)
                              }}
                              className="flex items-center space-x-1 px-3 py-1 text-xs bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                              title="Process Payment"
                            >
                              {icons.payment}
                              <span className="hidden sm:inline">Pay</span>
                            </button>
                          )}

                          <button
                            onClick={() => console.log('View bill:', bill)}
                            className="flex items-center space-x-1 px-3 py-1 text-xs bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                            title="View Details"
                          >
                            {icons.view}
                            <span className="hidden sm:inline">View</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="border-t border-gray-200 bg-gray-50 px-6 py-3 flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Showing {indexOfFirstBill + 1} to {Math.min(indexOfLastBill, filteredBills.length)} of {filteredBills.length} bills
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <span className="px-3 py-1 text-sm bg-teal-500 text-white rounded-md">
                    {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Generate Bill Modal */}
      {showGenerateBillModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">Generate New Bill</h2>
              <button
                onClick={() => setShowGenerateBillModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                {icons.close}
              </button>
            </div>
            <form onSubmit={handleGenerateBill} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Appointment</label>
                  <select
                    value={billForm.appointmentId}
                    onChange={(e) => setBillForm({...billForm, appointmentId: e.target.value})}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  >
                    <option value="">Select Appointment</option>
                    {appointments?.filter(apt => apt.is_completed).map(appointment => (
                      <option key={appointment.id} value={appointment.id}>
                        {appointment.patient?.name} - {appointment.slot_date}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Patient</label>
                  <select
                    value={billForm.patientId}
                    onChange={(e) => setBillForm({...billForm, patientId: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  >
                    <option value="">Select Patient</option>
                    {patients?.map(patient => (
                      <option key={patient.id} value={patient.id}>{patient.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Services */}
              <div>
                <div className="flex justify-between items-center mb-4">
                  <label className="block text-sm font-medium text-gray-700">Services</label>
                  <button
                    type="button"
                    onClick={addService}
                    className="flex items-center space-x-1 px-3 py-1 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 transition-colors"
                  >
                    {icons.add}
                    <span>Add Service</span>
                  </button>
                </div>
                
                <div className="space-y-3">
                  {billForm.services.map((service, index) => (
                    <div key={index} className="grid grid-cols-4 gap-3 p-3 border border-gray-200 rounded-lg">
                      <input
                        type="text"
                        placeholder="Service name"
                        value={service.name}
                        onChange={(e) => updateService(index, 'name', e.target.value)}
                        className="col-span-2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                      />
                      <input
                        type="number"
                        placeholder="Amount"
                        value={service.amount}
                        onChange={(e) => updateService(index, 'amount', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                      />
                      {billForm.services.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeService(index)}
                          className="px-3 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 transition-colors"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Discount (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={billForm.discount}
                    onChange={(e) => setBillForm({...billForm, discount: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tax (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={billForm.tax}
                    onChange={(e) => setBillForm({...billForm, tax: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
                <textarea
                  value={billForm.notes}
                  onChange={(e) => setBillForm({...billForm, notes: e.target.value})}
                  rows="3"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors resize-none"
                  placeholder="Additional notes..."
                />
              </div>

              {/* Bill Summary */}
              <div className="bg-teal-50 p-4 rounded-lg border border-teal-200">
                <h3 className="font-semibold text-teal-800 mb-3">Bill Summary</h3>
                <div className="text-sm space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span className="font-medium">{currency}{billForm.services.reduce((sum, service) => sum + (parseFloat(service.amount || 0) * parseInt(service.quantity || 1)), 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Discount ({billForm.discount}%):</span>
                    <span className="font-medium text-red-600">-{currency}{((billForm.services.reduce((sum, service) => sum + (parseFloat(service.amount || 0) * parseInt(service.quantity || 1)), 0) * parseFloat(billForm.discount || 0)) / 100).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax ({billForm.tax}%):</span>
                    <span className="font-medium">+{currency}{(((billForm.services.reduce((sum, service) => sum + (parseFloat(service.amount || 0) * parseInt(service.quantity || 1)), 0) - ((billForm.services.reduce((sum, service) => sum + (parseFloat(service.amount || 0) * parseInt(service.quantity || 1)), 0) * parseFloat(billForm.discount || 0)) / 100)) * parseFloat(billForm.tax || 0)) / 100).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg border-t border-teal-300 pt-2">
                    <span>Total:</span>
                    <span className="text-teal-700">{currency}{calculateBillTotal().toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowGenerateBillModal(false)}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200"
                >
                  Generate Bill
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && selectedBill && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">Process Payment</h2>
              <button
                onClick={() => {
                  setShowPaymentModal(false)
                  setSelectedBill(null)
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                {icons.close}
              </button>
            </div>
            
            <div className="p-6">
              <div className="mb-6 p-4 bg-teal-50 rounded-lg border border-teal-200">
                <p className="text-sm text-teal-800 mb-1">
                  <span className="font-medium">Bill:</span> #{selectedBill.bill_number}
                </p>
                <p className="text-sm text-teal-800 mb-1">
                  <span className="font-medium">Patient:</span> {selectedBill.patient?.name}
                </p>
                <p className="text-sm font-semibold text-teal-900">
                  Amount: {currency}{selectedBill.total_amount}
                </p>
              </div>
              
              <form onSubmit={handleProcessPayment} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
                  <select
                    value={paymentForm.paymentMethod}
                    onChange={(e) => setPaymentForm({...paymentForm, paymentMethod: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  >
                    <option value="Cash">Cash</option>
                    <option value="Card">Card</option>
                    <option value="UPI">UPI</option>
                    <option value="Net Banking">Net Banking</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Amount Paid</label>
                  <input
                    type="number"
                    step="0.01"
                    value={paymentForm.paidAmount}
                    onChange={(e) => setPaymentForm({...paymentForm, paidAmount: e.target.value})}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Payment Reference</label>
                  <input
                    type="text"
                    value={paymentForm.paymentReference}
                    onChange={(e) => setPaymentForm({...paymentForm, paymentReference: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                    placeholder="Transaction ID, cheque number, etc."
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPaymentModal(false)
                      setSelectedBill(null)
                    }}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200"
                  >
                    Process Payment
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ReceptionBilling
