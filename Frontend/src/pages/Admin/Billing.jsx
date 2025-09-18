import React, { useContext, useEffect, useState } from 'react'
import { AdminContext } from '../../context/AdminContext'
import { AppContext } from '../../context/AppContext'
import { toast } from 'react-toastify'

const AdminBilling = () => {
  const { aToken, backendUrl } = useContext(AdminContext)
  const { currency } = useContext(AppContext)
  const [loading, setLoading] = useState(true)
  const [invoices, setInvoices] = useState([])
  const [statusFilter, setStatusFilter] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [invoicesPerPage] = useState(10)
  
  // Create invoice form state
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])
  const [creating, setCreating] = useState(false)
  const [invoiceForm, setInvoiceForm] = useState({
    patient_id: '',
    doctor_id: '',
    appointment_id: '',
    invoice_date: new Date().toISOString().split('T')[0],
    due_date: '',
    notes: '',
    items: [
      {
        item_type: 'Consultation',
        item_name: '',
        quantity: 1,
        unit_price: 0
      }
    ]
  })

  // Icons
  const icons = {
    billing: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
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
    refresh: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    ),
    add: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
      </svg>
    ),
    download: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    view: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
      </svg>
    ),
    check: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
    ),
    close: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
    trash: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
      </svg>
    ),
    empty: (
      <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    )
  }

  // Fetch invoices from MySQL API
  const fetchInvoices = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${backendUrl}/api/admin/invoices`, {
        headers: { atoken: aToken }
      })

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`)
      
      const data = await response.json()
      if (data.success) {
        setInvoices(data.invoices)
      } else {
        toast.error(data.message || 'Failed to fetch invoices')
      }
    } catch (error) {
      toast.error('Error fetching invoices: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  // Fetch patients and doctors for dropdowns
  const fetchFormData = async () => {
    try {
      // Fetch patients
      const patientsResponse = await fetch(`${backendUrl}/api/admin/all-patients`, {
        headers: { atoken: aToken }
      })
      const patientsData = await patientsResponse.json()
      if (patientsData.success) {
        setPatients(patientsData.patients)
      }

      // Fetch doctors
      const doctorsResponse = await fetch(`${backendUrl}/api/admin/all-doctors`, {
        headers: { atoken: aToken }
      })
      const doctorsData = await doctorsResponse.json()
      if (doctorsData.success) {
        setDoctors(doctorsData.doctors)
      }
    } catch (error) {
      console.error('Error fetching form data:', error)
    }
  }

  useEffect(() => {
    if (aToken) {
      fetchInvoices()
      fetchFormData()
    }
  }, [aToken])

  // Filter and search invoices
  const filteredInvoices = invoices?.filter(invoice => {
    const matchesStatus = statusFilter === 'All' || invoice.status === statusFilter
    const matchesSearch = invoice.invoice_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         invoice.patient?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         invoice.doctor?.user?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesStatus && matchesSearch
  })

  // Pagination
  const indexOfLastInvoice = currentPage * invoicesPerPage
  const indexOfFirstInvoice = indexOfLastInvoice - invoicesPerPage
  const currentInvoices = filteredInvoices?.slice(indexOfFirstInvoice, indexOfLastInvoice) || []
  const totalPages = Math.ceil((filteredInvoices?.length || 0) / invoicesPerPage)

  // Create new invoice
  const handleCreateInvoice = async (e) => {
    e.preventDefault()
    
    if (!invoiceForm.patient_id) {
      toast.error('Please select a patient')
      return
    }

    if (invoiceForm.items.some(item => !item.item_name || item.unit_price <= 0)) {
      toast.error('Please fill in all item details')
      return
    }

    try {
      setCreating(true)
      
      // Calculate total_price for each item
      const itemsWithTotal = invoiceForm.items.map(item => ({
        ...item,
        total_price: parseFloat(item.quantity) * parseFloat(item.unit_price)
      }))

      const payload = {
        ...invoiceForm,
        items: itemsWithTotal,
        doctor_id: invoiceForm.doctor_id || null,
        appointment_id: invoiceForm.appointment_id || null,
        due_date: invoiceForm.due_date || null
      }

      const response = await fetch(`${backendUrl}/api/admin/create-invoice`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          atoken: aToken
        },
        body: JSON.stringify(payload)
      })

      const data = await response.json()
      if (data.success) {
        toast.success(`Invoice created successfully! Invoice #${data.invoiceNumber}`)
        setShowCreateModal(false)
        resetForm()
        fetchInvoices()
      } else {
        toast.error(data.message || 'Failed to create invoice')
      }
    } catch (error) {
      toast.error('Error creating invoice: ' + error.message)
    } finally {
      setCreating(false)
    }
  }

  const resetForm = () => {
    setInvoiceForm({
      patient_id: '',
      doctor_id: '',
      appointment_id: '',
      invoice_date: new Date().toISOString().split('T')[0],
      due_date: '',
      notes: '',
      items: [{
        item_type: 'Consultation',
        item_name: '',
        quantity: 1,
        unit_price: 0
      }]
    })
  }

  // Add new item to invoice
  const addInvoiceItem = () => {
    setInvoiceForm(prev => ({
      ...prev,
      items: [...prev.items, {
        item_type: 'Consultation',
        item_name: '',
        quantity: 1,
        unit_price: 0
      }]
    }))
  }

  // Remove item from invoice
  const removeInvoiceItem = (index) => {
    if (invoiceForm.items.length > 1) {
      setInvoiceForm(prev => ({
        ...prev,
        items: prev.items.filter((_, i) => i !== index)
      }))
    }
  }

  // Update item in invoice
  const updateInvoiceItem = (index, field, value) => {
    setInvoiceForm(prev => ({
      ...prev,
      items: prev.items.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }))
  }

  // Calculate total amount
  const calculateTotal = () => {
    return invoiceForm.items.reduce((sum, item) => 
      sum + (parseFloat(item.quantity) * parseFloat(item.unit_price || 0)), 0
    )
  }

  // Update invoice status
  const updateInvoiceStatus = async (invoiceId, newStatus, paidAmount = null) => {
    try {
      const payload = { status: newStatus }
      if (paidAmount !== null) {
        payload.paid_amount = paidAmount
        payload.payment_method = 'Cash'
      }

      const response = await fetch(`${backendUrl}/api/admin/invoice-status/${invoiceId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          atoken: aToken
        },
        body: JSON.stringify(payload)
      })

      const data = await response.json()
      if (data.success) {
        toast.success('Invoice status updated successfully')
        fetchInvoices()
      } else {
        toast.error(data.message || 'Failed to update invoice')
      }
    } catch (error) {
      toast.error('Error updating invoice: ' + error.message)
    }
  }

  // Fixed calculations based on database schema
  const totalRevenue = invoices?.reduce((sum, inv) => 
    inv.status === 'Paid' ? sum + parseFloat(inv.total_amount || 0) : sum, 0
  ) || 0

  const pendingAmount = invoices?.reduce((sum, inv) => 
    inv.status === 'Pending' ? sum + parseFloat(inv.total_amount || 0) : sum, 0
  ) || 0

  const cancelledAmount = invoices?.reduce((sum, inv) => 
    inv.status === 'Cancelled' ? sum + parseFloat(inv.total_amount || 0) : sum, 0
  ) || 0

  const exportToCSV = () => {
    if (!invoices.length) {
      toast.error('No invoices to export')
      return
    }

    const csvContent = [
      ['Invoice Number', 'Patient', 'Doctor', 'Date', 'Total Amount', 'Paid Amount', 'Status'],
      ...filteredInvoices.map(invoice => [
        invoice.invoice_number,
        invoice.patient?.name || 'N/A',
        invoice.doctor?.user?.name || 'N/A',
        new Date(invoice.invoice_date).toLocaleDateString(),
        invoice.total_amount,
        invoice.paid_amount || 0,
        invoice.status
      ])
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `invoices-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
    toast.success('Report exported successfully')
  }

  // Loading state
  if (loading && invoices.length === 0) {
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
              <p className="text-gray-600">Manage invoices and financial records</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={exportToCSV}
              disabled={loading || !invoices.length}
              className="flex items-center space-x-2 bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 transform hover:scale-105 disabled:opacity-50"
            >
              {icons.download}
              <span>Export CSV</span>
            </button>
            <button 
              onClick={() => setShowCreateModal(true)}
              className="flex items-center space-x-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200 transform hover:scale-105"
            >
              {icons.add}
              <span>Create Invoice</span>
            </button>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                {icons.search}
              </div>
              <input
                type="text"
                placeholder="Search invoices by number, patient, or doctor..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
              />
            </div>

            {/* Status Filter */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                {icons.filter}
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors bg-white min-w-[150px]"
              >
                <option value="All">All Status</option>
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            {/* Refresh Button */}
            <button 
              onClick={fetchInvoices}
              disabled={loading}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 transition-colors"
            >
              {icons.refresh}
              <span>{loading ? 'Loading...' : 'Refresh'}</span>
            </button>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center space-x-6 text-sm text-gray-600">
              <span>Total Invoices: <span className="font-semibold text-gray-800">{invoices?.length || 0}</span></span>
              <span>Paid: <span className="font-semibold text-green-600">{invoices?.filter(i => i.status === 'Paid').length || 0}</span></span>
              <span>Pending: <span className="font-semibold text-yellow-600">{invoices?.filter(i => i.status === 'Pending').length || 0}</span></span>
            </div>
            {(searchTerm || statusFilter !== 'All') && (
              <span className="text-sm text-gray-600">
                Showing {filteredInvoices?.length || 0} results
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Summary Cards - Above Table */}
      {!loading && invoices.length > 0 && (
        <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm text-center">
            <h3 className="text-gray-600 text-sm font-medium mb-2">Total Revenue</h3>
            <p className="text-3xl font-bold text-green-600">{currency}{totalRevenue.toFixed(2)}</p>
            <p className="text-xs text-gray-500 mt-1">Paid invoices</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm text-center">
            <h3 className="text-gray-600 text-sm font-medium mb-2">Pending Amount</h3>
            <p className="text-3xl font-bold text-yellow-600">{currency}{pendingAmount.toFixed(2)}</p>
            <p className="text-xs text-gray-500 mt-1">Awaiting payment</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm text-center">
            <h3 className="text-gray-600 text-sm font-medium mb-2">Cancelled</h3>
            <p className="text-3xl font-bold text-red-600">{currency}{cancelledAmount.toFixed(2)}</p>
            <p className="text-xs text-gray-500 mt-1">Cancelled invoices</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm text-center">
            <h3 className="text-gray-600 text-sm font-medium mb-2">Total Invoices</h3>
            <p className="text-3xl font-bold text-teal-600">{invoices?.length || 0}</p>
            <p className="text-xs text-gray-500 mt-1">All time</p>
          </div>
        </div>
      )}

      {/* Invoices Table */}
      {loading ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6">
            <div className="animate-pulse space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4">
                  <div className="h-4 bg-gray-200 rounded w-20"></div>
                  <div className="h-4 bg-gray-200 rounded w-32"></div>
                  <div className="h-4 bg-gray-200 rounded w-24"></div>
                  <div className="h-4 bg-gray-200 rounded w-20"></div>
                  <div className="h-4 bg-gray-200 rounded w-16"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : filteredInvoices?.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
          <div className="flex justify-center mb-4">
            {icons.empty}
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            {searchTerm || statusFilter !== 'All' ? "No invoices found" : "No invoices created yet"}
          </h3>
          <p className="text-gray-600 mb-6">
            {searchTerm || statusFilter !== 'All' 
              ? "Try adjusting your search terms or filters" 
              : "Create your first invoice to get started"
            }
          </p>
          {!searchTerm && statusFilter === 'All' && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-teal-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200 transform hover:scale-105"
            >
              {icons.add}
              <span>Create Invoice</span>
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Table Header */}
          <div className="hidden lg:grid lg:grid-cols-7 bg-gray-50 px-6 py-4 text-sm font-medium text-gray-700 border-b border-gray-200">
            <span>Invoice #</span>
            <span>Patient</span>
            <span>Doctor</span>
            <span>Date</span>
            <span>Amount</span>
            <span>Status</span>
            <span className="text-center">Actions</span>
          </div>

          {/* Table Body */}
          <div className="divide-y divide-gray-200">
            {currentInvoices.map((invoice) => (
              <div
                key={invoice.id}
                className="lg:grid lg:grid-cols-7 items-center px-6 py-4 hover:bg-gray-50 transition-colors"
              >
                {/* Invoice Number */}
                <div className="mb-3 lg:mb-0">
                  <p className="font-mono text-sm font-semibold text-gray-800">#{invoice.invoice_number}</p>
                  <p className="text-xs text-gray-500">ID: {invoice.id}</p>
                </div>
                
                {/* Patient */}
                <div className="mb-3 lg:mb-0">
                  <p className="font-semibold text-gray-800">{invoice.patient?.name || 'N/A'}</p>
                  <p className="text-xs text-gray-500">{invoice.patient?.email || 'No email'}</p>
                </div>
                
                {/* Doctor */}
                <div className="mb-3 lg:mb-0">
                  <p className="text-sm text-gray-800">{invoice.doctor?.user?.name || 'N/A'}</p>
                  <p className="text-xs text-gray-500">{invoice.doctor?.speciality || 'N/A'}</p>
                </div>
                
                {/* Date */}
                <div className="mb-3 lg:mb-0">
                  <p className="text-sm text-gray-800">{new Date(invoice.invoice_date).toLocaleDateString()}</p>
                  {invoice.due_date && (
                    <p className="text-xs text-gray-500">Due: {new Date(invoice.due_date).toLocaleDateString()}</p>
                  )}
                </div>
                
                {/* Amount */}
                <div className="mb-3 lg:mb-0">
                  <p className="font-semibold text-gray-800">{currency}{parseFloat(invoice.total_amount || 0).toFixed(2)}</p>
                  {invoice.paid_amount > 0 && (
                    <p className="text-xs text-green-600">Paid: {currency}{parseFloat(invoice.paid_amount).toFixed(2)}</p>
                  )}
                </div>
                
                {/* Status */}
                <div className="mb-3 lg:mb-0 text-center">
                  <span
                    className={`px-3 py-1 text-xs rounded-full font-medium ${
                      invoice.status === 'Paid' 
                        ? 'bg-green-100 text-green-800' 
                        : invoice.status === 'Pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {invoice.status}
                  </span>
                </div>
                
                {/* Actions */}
                <div className="flex justify-center space-x-2">
                  {invoice.status === 'Pending' && (
                    <>
                      <button
                        onClick={() => updateInvoiceStatus(invoice.id, 'Paid', invoice.total_amount)}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                        title="Mark as Paid"
                      >
                        {icons.check}
                      </button>
                      <button
                        onClick={() => updateInvoiceStatus(invoice.id, 'Cancelled')}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Cancel Invoice"
                      >
                        {icons.close}
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => {
                      console.log('View invoice:', invoice.id, 'Items:', invoice.items)
                    }}
                    className="p-2 text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                    title="View Details"
                  >
                    {icons.view}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="border-t border-gray-200 bg-gray-50 px-6 py-3 flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Showing {indexOfFirstInvoice + 1} to {Math.min(indexOfLastInvoice, filteredInvoices?.length || 0)} of {filteredInvoices?.length || 0} invoices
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
        </div>
      )}

      {/* Create Invoice Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800">Create New Invoice</h2>
              <button
                onClick={() => {
                  setShowCreateModal(false)
                  resetForm()
                }}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                {icons.close}
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Patient <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={invoiceForm.patient_id}
                    onChange={(e) => setInvoiceForm(prev => ({...prev, patient_id: e.target.value}))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                    required
                  >
                    <option value="">Select Patient</option>
                    {patients.map(patient => (
                      <option key={patient.id} value={patient.id}>
                        {patient.name} - {patient.phone}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Doctor (Optional)</label>
                  <select
                    value={invoiceForm.doctor_id}
                    onChange={(e) => setInvoiceForm(prev => ({...prev, doctor_id: e.target.value}))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  >
                    <option value="">Select Doctor</option>
                    {doctors.map(doctor => (
                      <option key={doctor._id} value={doctor._id}>
                        {doctor.name} - {doctor.speciality}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Invoice Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={invoiceForm.invoice_date}
                    onChange={(e) => setInvoiceForm(prev => ({...prev, invoice_date: e.target.value}))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Due Date (Optional)</label>
                  <input
                    type="date"
                    value={invoiceForm.due_date}
                    onChange={(e) => setInvoiceForm(prev => ({...prev, due_date: e.target.value}))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                  />
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Notes (Optional)</label>
                <textarea
                  value={invoiceForm.notes}
                  onChange={(e) => setInvoiceForm(prev => ({...prev, notes: e.target.value}))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors resize-none"
                  rows="3"
                  placeholder="Add any notes for this invoice..."
                />
              </div>

              <div className="mb-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Invoice Items</h3>
                  <button
                    type="button"
                    onClick={addInvoiceItem}
                    className="flex items-center space-x-2 bg-teal-100 text-teal-700 px-4 py-2 rounded-lg text-sm hover:bg-teal-200 transition-colors"
                  >
                    {icons.add}
                    <span>Add Item</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {invoiceForm.items.map((item, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                          <select
                            value={item.item_type}
                            onChange={(e) => updateInvoiceItem(index, 'item_type', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                          >
                            <option value="Consultation">Consultation</option>
                            <option value="Medicine">Medicine</option>
                            <option value="Lab Test">Lab Test</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Item Name <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={item.item_name}
                            onChange={(e) => updateInvoiceItem(index, 'item_name', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                            placeholder="Enter item name"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => updateInvoiceItem(index, 'quantity', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Unit Price <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.unit_price}
                            onChange={(e) => updateInvoiceItem(index, 'unit_price', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors"
                            placeholder="0.00"
                            required
                          />
                        </div>

                        <div className="flex items-end">
                          <div className="w-full">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Total</label>
                            <div className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg text-sm font-semibold text-gray-800">
                              {currency}{(item.quantity * item.unit_price).toFixed(2)}
                            </div>
                          </div>
                          {invoiceForm.items.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeInvoiceItem(index)}
                              className="ml-2 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              {icons.trash}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 p-4 bg-teal-50 rounded-lg border border-teal-200">
                  <div className="text-right">
                    <div className="text-lg font-bold text-teal-800">
                      Total Amount: {currency}{calculateTotal().toFixed(2)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 justify-end pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false)
                    resetForm()
                  }}
                  className="px-6 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 font-medium text-gray-700"
                  disabled={creating}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating || calculateTotal() === 0}
                  className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-lg hover:from-teal-600 hover:to-teal-700 transition-all duration-200 font-medium disabled:opacity-50"
                >
                  {creating ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      {icons.add}
                      <span>Create Invoice</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminBilling
