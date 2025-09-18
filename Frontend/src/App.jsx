import React, { useContext, useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

// Contexts
import { DoctorContext } from './context/DoctorContext'
import { AdminContext } from './context/AdminContext'
import { ReceptionistContext } from './context/ReceptionistContext'
import { PharmacistContext } from './context/PharmacistContext'

// Layout
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'

// Admin Pages
import Dashboard from './pages/Admin/Dashboard'
import AllAppointments from './pages/Admin/AllAppointments'
import AddDoctor from './pages/Admin/AddDoctor'
import DoctorsList from './pages/Admin/DoctorsList'
import AdminBilling from './pages/Admin/Billing'
import Departments from './pages/Admin/Department'
import AdminReports from './pages/Admin/Reports'
import UserManagement from './pages/Admin/UserManagement'
import AdminSettings from './pages/Admin/Settings'
import PatientsList from './pages/Admin/PatientList'

// Doctor Pages
import DoctorDashboard from './pages/Doctor/DoctorDashboard'
import DoctorAppointments from './pages/Doctor/DoctorAppointments'
import DoctorProfile from './pages/Doctor/DoctorProfile'
import LabTests from './pages/Doctor/LabTests'
import MedicalNotes from './pages/Doctor/MedicalNotes'
import Prescriptions from './pages/Doctor/Prescriptions'
import MyPatients from './pages/Doctor/MyPatients'

// Receptionist Pages
import ReceptionDashboard from './pages/Receptionist/ReceptionDashboard'
import PatientRegistration from './pages/Receptionist/PatientRegistration'
import ManageAppointments from './pages/Receptionist/ManageAppointments'
import ReceptionBilling from './pages/Receptionist/ReceptionBilling'
import ReceptionReports from './pages/Receptionist/ReceptionReports'
import VisitorManagement from './pages/Receptionist/VisitorManagement'

// Pharmacist Pages
import PharmacyDashboard from './pages/Pharmacist/PharmacyDashboard'
import PharmacistPrescriptions from './pages/Pharmacist/Prescriptions'
import Inventory from './pages/Pharmacist/Inventory'
import PharmacyBilling from './pages/Pharmacist/PharmacyBilling'
import PharmacyReports from './pages/Pharmacist/PharmacyReports'

// Auth
import Login from './pages/Login'

const App = () => {
  // Safe destructuring with fallback empty objects
  const { dToken } = useContext(DoctorContext) || {}
  const { aToken } = useContext(AdminContext) || {}
  const { rToken } = useContext(ReceptionistContext) || {}
  const { pToken } = useContext(PharmacistContext) || {}

  // Sidebar state management
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Check if any user is logged in
  const isLoggedIn = dToken || aToken || rToken || pToken

  // Determine user role for UI customization
  const userRole = dToken ? 'doctor' : aToken ? 'admin' : rToken ? 'receptionist' : pToken ? 'pharmacist' : null

  // Sidebar handlers
  const toggleSidebar = () => setSidebarOpen(prev => !prev)
  const closeSidebar = () => setSidebarOpen(false)

  return isLoggedIn ? (
    <div className="min-h-screen bg-[#F8F9FD]">
      <ToastContainer 
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
      
      {/* Responsive Navbar with hamburger menu */}
      <Navbar 
        userRole={userRole} 
        onToggleSidebar={toggleSidebar}
        sidebarOpen={sidebarOpen}
      />
      
      {/* Responsive Sidebar */}
      <Sidebar 
        userRole={userRole} 
        isOpen={sidebarOpen}
        onClose={closeSidebar}
      />
      
      {/* Main Content Area - Responsive layout */}
      <main className={`
        transition-all duration-300 ease-in-out
        pt-16 min-h-screen
        ${isLoggedIn ? 'lg:pl-64 xl:pl-72' : ''}
      `}>
        <div className="p-3 sm:p-4 lg:p-6">
          <Routes>
            {/* Default Route */}
            <Route path="/" element={
              <div className="text-center py-12 sm:py-20">
                <div className="max-w-2xl mx-auto">
                  <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-4">
                    Welcome to Hospital Management System
                  </h2>
                  <p className="text-sm sm:text-base text-gray-600">
                    Select a menu item from the sidebar to get started
                  </p>
                </div>
              </div>
            } />

            {/* ================= ADMIN ROUTES ================= */}
            {aToken && (
              <>
                <Route path="/admin-dashboard" element={<Dashboard />} />
                <Route path="/all-appointments" element={<AllAppointments />} />
                <Route path="/add-doctor" element={<AddDoctor />} />
                <Route path="/doctor-list" element={<DoctorsList />} />
                <Route path="/departments" element={<Departments />} />
                <Route path="/admin-billing" element={<AdminBilling />} />
                <Route path="/admin-reports" element={<AdminReports />} />
                <Route path="/user-management" element={<UserManagement />} />
                <Route path="/admin-settings" element={<AdminSettings />} />
                <Route path="/patients-list" element={<PatientsList />} />
              </>
            )}

            {/* ================= DOCTOR ROUTES ================= */}
            {dToken && (
              <>
                <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
                <Route path="/doctor-appointments" element={<DoctorAppointments />} />
                <Route path="/doctor-profile" element={<DoctorProfile />} />
                <Route path="/lab-tests/:patientId" element={<LabTests />} />
                <Route path="/medical-notes/:patientId" element={<MedicalNotes />} />
                <Route path="/prescriptions" element={<Prescriptions />} />
                <Route path="/my-patients" element={<MyPatients />} />
              </>
            )}

            {/* ================= RECEPTIONIST ROUTES ================= */}
            {rToken && (
              <>
                <Route path="/reception-dashboard" element={<ReceptionDashboard />} />
                <Route path="/receptionist-dashboard" element={<ReceptionDashboard />} />
                <Route path="/patient-registration" element={<PatientRegistration />} />
                <Route path="/manage-appointments" element={<ManageAppointments />} />
                <Route path="/reception-billing" element={<ReceptionBilling />} />
                <Route path="/reception-reports" element={<ReceptionReports />} />
                <Route path="/visitor-management" element={<VisitorManagement />} />
              </>
            )}

            {/* ================= PHARMACIST ROUTES ================= */}
            {pToken && (
              <>
                <Route path="/pharmacy-dashboard" element={<PharmacyDashboard />} />
                <Route path="/pharmacist-dashboard" element={<PharmacyDashboard />} />
                <Route path="/pharmacist-prescriptions" element={<PharmacistPrescriptions />} />
                <Route path="/inventory" element={<Inventory />} />
                <Route path="/pharmacy-billing" element={<PharmacyBilling />} />
                <Route path="/pharmacy-reports" element={<PharmacyReports />} />
              </>
            )}

            {/* Catch-all route for 404 */}
            <Route path="*" element={
              <div className="text-center py-12 sm:py-20">
                <div className="max-w-2xl mx-auto">
                  <h2 className="text-xl sm:text-2xl font-semibold text-red-600 mb-4">
                    404 - Page Not Found
                  </h2>
                  <p className="text-sm sm:text-base text-gray-600">
                    The page you're looking for doesn't exist or you don't have permission to access it.
                  </p>
                </div>
              </div>
            } />
          </Routes>
        </div>
      </main>
    </div>
  ) : (
    <>
      <ToastContainer 
        position="top-center"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
      <Login />
    </>
  )
}

export default App
