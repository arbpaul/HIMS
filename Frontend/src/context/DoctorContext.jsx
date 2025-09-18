import { createContext, useState, useEffect } from "react";
import axios from 'axios'
import { toast } from 'react-toastify'

export const DoctorContext = createContext()

const DoctorContextProvider = (props) => {
    const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000'

    const [dToken, setDToken] = useState('')
    const [doctorId, setDoctorId] = useState('')
    const [appointments, setAppointments] = useState([])
    const [dashData, setDashData] = useState(null)
    const [profileData, setProfileData] = useState(null)

    // Helper function to decode JWT and extract doctorId
    const decodeJWT = (token) => {
        try {
            const base64Url = token.split('.')[1]
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
            const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
            }).join(''))
            return JSON.parse(jsonPayload)
        } catch (error) {
            console.error('Error decoding JWT:', error)
            return null
        }
    }

    // Initialize from localStorage
    useEffect(() => {
        const token = localStorage.getItem('dToken')
        let docId = localStorage.getItem('doctorId')
        
        console.log('DoctorContext initializing:', { token: !!token, docId })
        
        if (token) {
            setDToken(token)
            
            // If doctorId is missing, try to extract from JWT token
            if (!docId) {
                console.log('DoctorId missing, attempting to extract from JWT')
                const decoded = decodeJWT(token)
                if (decoded && decoded.doctorId) {
                    docId = decoded.doctorId.toString()
                    localStorage.setItem('doctorId', docId)
                    console.log('Extracted doctorId from JWT:', docId)
                }
            }
        }
        
        if (docId) setDoctorId(docId)
    }, [])

    // Rest of your context functions remain the same...
    const getDashData = async () => {
        console.log('getDashData called with:', { dToken: !!dToken, doctorId })
        
        if (!dToken) {
            console.error('No dToken available for dashboard')
            toast.error('Authentication required. Please login.')
            return
        }

        if (!doctorId) {
            console.error('No doctorId available for dashboard')
            toast.error('Doctor ID missing. Please login again.')
            return
        }

        try {
            console.log('Making dashboard API call...')
            
            const { data } = await axios.post(backendUrl + '/api/doctor/dashboard', 
                { docId: doctorId }, 
                { headers: { dtoken: dToken } }
            )

            console.log('Dashboard API response:', data)

            if (data.success) {
                setDashData(data.dashData)
                console.log('Dashboard data set successfully')
            } else {
                console.error('Dashboard API error:', data.message)
                toast.error(data.message)
            }
        } catch (error) {
            console.error('Dashboard fetch error:', error)
            toast.error('Failed to load dashboard: ' + (error.response?.data?.message || error.message))
        }
    }

    const getAppointments = async () => {
    if (!dToken || !doctorId) {
        console.log('Missing auth data for appointments:', { dToken: !!dToken, doctorId: !!doctorId })
        return
    }

    try {
        const { data } = await axios.post(backendUrl + '/api/doctor/appointments', 
            { docId: doctorId }, 
            { headers: { dtoken: dToken } }
        )

        if (data.success) {
            setAppointments(data.appointments.reverse()) // Most recent first
        } else {
            toast.error(data.message)
        }
    } catch (error) {
        console.log(error)
        toast.error(error.message)
    }
}

    const value = {
        dToken, setDToken, 
        doctorId, setDoctorId,
        backendUrl,
        appointments,
        dashData, 
        getDashData,
        profileData, 
        setProfileData,
        getAppointments,
      
        // ... other functions
    }

    return (
        <DoctorContext.Provider value={value}>
            {props.children}
        </DoctorContext.Provider>
    )
}

export default DoctorContextProvider
