import { createContext, useState, useEffect } from "react";
import axios from 'axios'
import { toast } from 'react-toastify'

export const ReceptionistContext = createContext({
    rToken: '',
    receptionistId: '',
    setRToken: () => { },
    setReceptionistId: () => { },
    backendUrl: ''
})

const ReceptionistContextProvider = (props) => {
    const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000'

    const [rToken, setRToken] = useState('')
    const [receptionistId, setReceptionistId] = useState('')
    const [dashData, setDashData] = useState(null)
    const [profileData, setProfileData] = useState(null)
    const [patients, setPatients] = useState([])
    const [appointments, setAppointments] = useState([])
    const [visitors, setVisitors] = useState([])
    const [bills, setBills] = useState([])
    const [reports, setReports] = useState(null)
    const [doctors, setDoctors] = useState([])

    // Initialize from localStorage
    useEffect(() => {
        const token = localStorage.getItem('rToken')
        const recId = localStorage.getItem('receptionistId')

        if (token) setRToken(token)
        if (recId) setReceptionistId(recId)
    }, [])

    // ================== DASHBOARD ==================
    const getDashData = async () => {
        if (!rToken || !receptionistId) return null

        try {
            const { data } = await axios.post(backendUrl + '/api/receptionist/dashboard',
                { recId: receptionistId },
                { headers: { rtoken: rToken } }
            )

            if (data.success) {
                setDashData(data.dashData)
                return data  // ✅ RETURN the data here!
            } else {
                toast.error(data.message)
                return null
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to load dashboard data')
            return null  // ✅ Return null on error
        }
    }



    // ================== PATIENT MANAGEMENT ==================
    const registerPatient = async (patientData) => {
        if (!rToken) return false

        try {
            const { data } = await axios.post(backendUrl + '/api/receptionist/patient-registration',
                patientData,
                { headers: { rtoken: rToken } }
            )

            if (data.success) {
                toast.success(data.message)
                await getAllPatients() // Refresh patient list
                return true
            } else {
                toast.error(data.message)
                return false
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to register patient')
            return false
        }
    }

    const updatePatient = async (patientData) => {
        if (!rToken) return false

        try {
            const { data } = await axios.post(backendUrl + '/api/receptionist/update-patient',
                patientData,
                { headers: { rtoken: rToken } }
            )

            if (data.success) {
                toast.success(data.message)
                await getAllPatients() // Refresh patient list
                return true
            } else {
                toast.error(data.message)
                return false
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to update patient')
            return false
        }
    }

    const getAllPatients = async (page = 1, limit = 20) => {
        if (!rToken) return

        try {
            const { data } = await axios.post(backendUrl + '/api/receptionist/get-all-patients',
                { page, limit },
                { headers: { rtoken: rToken } }
            )

            if (data.success) {
                setPatients(data.patients)
                return data
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to load patients')
        }
    }

    const searchPatients = async (searchTerm) => {
        if (!rToken || !searchTerm) return []

        try {
            const { data } = await axios.post(backendUrl + '/api/receptionist/search-patients',
                { searchTerm },
                { headers: { rtoken: rToken } }
            )

            if (data.success) {
                return data.patients
            } else {
                toast.error(data.message)
                return []
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to search patients')
            return []
        }
    }

    // ================== APPOINTMENT MANAGEMENT ==================
    const getAppointments = async (filters = {}) => {
        if (!rToken) return

        try {
            const { data } = await axios.post(backendUrl + '/api/receptionist/appointments',
                filters,
                { headers: { rtoken: rToken } }
            )

            if (data.success) {
                setAppointments(data.appointments)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to load appointments')
        }
    }

    const bookAppointment = async (appointmentData) => {
        if (!rToken) return false

        try {
            const { data } = await axios.post(backendUrl + '/api/receptionist/book-appointment',
                appointmentData,
                { headers: { rtoken: rToken } }
            )

            if (data.success) {
                toast.success(data.message)
                await getAppointments() // Refresh appointments
                return { success: true, appointmentId: data.appointmentId }
            } else {
                toast.error(data.message)
                return { success: false, message: data.message }
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to book appointment')
            return { success: false, message: 'Failed to book appointment' }
        }
    }

    const cancelAppointment = async (appointmentId) => {
        if (!rToken || !appointmentId) return false

        try {
            const { data } = await axios.post(backendUrl + '/api/receptionist/cancel-appointment',
                { appointmentId },
                { headers: { rtoken: rToken } }
            )

            if (data.success) {
                toast.success(data.message)
                await getAppointments() // Refresh appointments
                return true
            } else {
                toast.error(data.message)
                return false
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to cancel appointment')
            return false
        }
    }

    const rescheduleAppointment = async (appointmentId, newDate, newTime) => {
        if (!rToken || !appointmentId) return false

        try {
            const { data } = await axios.post(backendUrl + '/api/receptionist/reschedule-appointment',
                { appointmentId, newDate, newTime },
                { headers: { rtoken: rToken } }
            )

            if (data.success) {
                toast.success(data.message)
                await getAppointments() // Refresh appointments
                return true
            } else {
                toast.error(data.message)
                return false
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to reschedule appointment')
            return false
        }
    }

    const checkInPatient = async (appointmentId) => {
        if (!rToken || !appointmentId) return false

        try {
            const { data } = await axios.post(backendUrl + '/api/receptionist/check-in-patient',
                { appointmentId },
                { headers: { rtoken: rToken } }
            )

            if (data.success) {
                toast.success(data.message)
                await getAppointments() // Refresh appointments
                return true
            } else {
                toast.error(data.message)
                return false
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to check in patient')
            return false
        }
    }

    const checkOutPatient = async (appointmentId) => {
        if (!rToken || !appointmentId) return false

        try {
            const { data } = await axios.post(backendUrl + '/api/receptionist/check-out-patient',
                { appointmentId },
                { headers: { rtoken: rToken } }
            )

            if (data.success) {
                toast.success(data.message)
                await getAppointments() // Refresh appointments
                return true
            } else {
                toast.error(data.message)
                return false
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to check out patient')
            return false
        }
    }

    const getDoctorAvailability = async (doctorId, date) => {
        if (!rToken || !doctorId || !date) return []

        try {
            const { data } = await axios.post(backendUrl + '/api/receptionist/doctor-availability',
                { doctorId, date },
                { headers: { rtoken: rToken } }
            )

            if (data.success) {
                return data.availableSlots
            } else {
                toast.error(data.message)
                return []
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to get doctor availability')
            return []
        }
    }

    const getTodaysAppointments = async () => {
        if (!rToken) return []

        try {
            const { data } = await axios.post(backendUrl + '/api/receptionist/todays-appointments',
                {},
                { headers: { rtoken: rToken } }
            )

            if (data.success) {
                return data.appointments
            } else {
                toast.error(data.message)
                return []
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to get today\'s appointments')
            return []
        }
    }

    const getWaitingList = async () => {
        if (!rToken) return []

        try {
            const { data } = await axios.post(backendUrl + '/api/receptionist/waiting-list',
                {},
                { headers: { rtoken: rToken } }
            )

            if (data.success) {
                return data.waitingPatients
            } else {
                toast.error(data.message)
                return []
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to get waiting list')
            return []
        }
    }

    // ================== BILLING MANAGEMENT ==================
    const getBilling = async (filters = {}) => {
        if (!rToken) return

        try {
            const { data } = await axios.post(backendUrl + '/api/receptionist/billing',
                filters,
                { headers: { rtoken: rToken } }
            )

            if (data.success) {
                setBills(data.bills)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to load billing data')
        }
    }

    const generateBill = async (billData) => {
        if (!rToken) return false

        try {
            const { data } = await axios.post(backendUrl + '/api/receptionist/generate-bill',
                billData,
                { headers: { rtoken: rToken } }
            )

            if (data.success) {
                toast.success(data.message)
                await getBilling() // Refresh bills
                return { success: true, billId: data.billId, totalAmount: data.totalAmount }
            } else {
                toast.error(data.message)
                return { success: false, message: data.message }
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to generate bill')
            return { success: false, message: 'Failed to generate bill' }
        }
    }

    const processPayment = async (paymentData) => {
        if (!rToken) return false

        try {
            const { data } = await axios.post(backendUrl + '/api/receptionist/process-payment',
                paymentData,
                { headers: { rtoken: rToken } }
            )

            if (data.success) {
                toast.success(data.message)
                await getBilling() // Refresh bills
                return true
            } else {
                toast.error(data.message)
                return false
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to process payment')
            return false
        }
    }

    // ================== VISITOR MANAGEMENT ==================
    const getVisitors = async () => {
        if (!rToken) return

        try {
            const { data } = await axios.post(backendUrl + '/api/receptionist/visitor-management',
                {},
                { headers: { rtoken: rToken } }
            )

            if (data.success) {
                setVisitors(data.visitors)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to load visitors')
        }
    }

    const addVisitor = async (visitorData) => {
        if (!rToken) return false

        try {
            const { data } = await axios.post(backendUrl + '/api/receptionist/add-visitor',
                visitorData,
                { headers: { rtoken: rToken } }
            )

            if (data.success) {
                toast.success(data.message)
                await getVisitors() // Refresh visitors
                return { success: true, visitorId: data.visitorId }
            } else {
                toast.error(data.message)
                return { success: false, message: data.message }
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to add visitor')
            return { success: false, message: 'Failed to add visitor' }
        }
    }

    const removeVisitor = async (visitorId) => {
        if (!rToken || !visitorId) return false

        try {
            const { data } = await axios.post(backendUrl + '/api/receptionist/remove-visitor',
                { visitorId },
                { headers: { rtoken: rToken } }
            )

            if (data.success) {
                toast.success(data.message)
                await getVisitors() // Refresh visitors
                return true
            } else {
                toast.error(data.message)
                return false
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to remove visitor')
            return false
        }
    }

    // ================== REPORTS ==================
    const getReports = async (reportType, startDate, endDate) => {
        if (!rToken) return null

        try {
            const { data } = await axios.post(backendUrl + '/api/receptionist/reports',
                { reportType, startDate, endDate },
                { headers: { rtoken: rToken } }
            )

            if (data.success) {
                setReports(data.reportData)
                return data.reportData
            } else {
                toast.error(data.message)
                return null
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to generate reports')
            return null
        }
    }

    // ================== PROFILE MANAGEMENT ==================
    const getProfileData = async () => {
        if (!rToken || !receptionistId) return

        try {
            const { data } = await axios.post(backendUrl + '/api/receptionist/profile',
                { recId: receptionistId },
                { headers: { rtoken: rToken } }
            )

            if (data.success) {
                setProfileData(data.profileData)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to load profile data')
        }
    }

    const updateProfile = async (profileUpdate) => {
        if (!rToken || !receptionistId) return false

        try {
            const { data } = await axios.post(backendUrl + '/api/receptionist/update-profile',
                { recId: receptionistId, ...profileUpdate },
                { headers: { rtoken: rToken } }
            )

            if (data.success) {
                toast.success(data.message)
                await getProfileData() // Refresh profile
                return true
            } else {
                toast.error(data.message)
                return false
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to update profile')
            return false
        }
    }

    // ================== COMMUNICATION ==================
    const sendSMSReminder = async (appointmentId, message) => {
        if (!rToken || !appointmentId) return false

        try {
            const { data } = await axios.post(backendUrl + '/api/receptionist/send-sms-reminder',
                { appointmentId, message },
                { headers: { rtoken: rToken } }
            )

            if (data.success) {
                toast.success(data.message)
                return true
            } else {
                toast.error(data.message)
                return false
            }
        } catch (error) {
            console.error(error)
            toast.error('Failed to send SMS reminder')
            return false
        }
    }


const getDoctors = async () => {
  try {
    console.log('Fetching doctors...', backendUrl + '/api/receptionist/doctors');
    console.log('Token:', rToken);
    
    const { data } = await axios.post(backendUrl + '/api/receptionist/doctors', {}, {
      headers: { rToken }
    });
    
    console.log('Doctors API response:', data);
    
    if (data.success) {
      setDoctors(data.doctors);
      return data.doctors;
    } else {
      console.error('API returned error:', data.message);
      toast.error(data.message);
      return [];
    }
  } catch (error) {
    console.error('Fetch doctors error details:', error);
    console.error('Error response:', error.response);
    toast.error('Failed to fetch doctors');
    return [];
  }
};



    const value = {
        // State
        rToken, setRToken,
        receptionistId, setReceptionistId,
        backendUrl,
        dashData, setDashData,
        profileData, setProfileData,
        patients, setPatients,
        appointments, setAppointments,
        visitors, setVisitors,
        bills, setBills,
        reports, setReports,

        // Dashboard
        getDashData,
    

        // Patient Management
        registerPatient,
        updatePatient,
        getAllPatients,
        searchPatients,

        // Appointment Management
        getAppointments,
        bookAppointment,
        cancelAppointment,
        rescheduleAppointment,
        checkInPatient,
        checkOutPatient,
        getDoctorAvailability,
        getTodaysAppointments,
        getWaitingList,
        getDoctors,
        doctors,
        // Billing Management
        getBilling,
        generateBill,
        processPayment,

        // Visitor Management
        getVisitors,
        addVisitor,
        removeVisitor,

        // Reports
        getReports,

        // Profile Management
        getProfileData,
        updateProfile,

        // Communication
        sendSMSReminder
    }

    return (
        <ReceptionistContext.Provider value={value}>
            {props.children}
        </ReceptionistContext.Provider>
    )
}

export default ReceptionistContextProvider
