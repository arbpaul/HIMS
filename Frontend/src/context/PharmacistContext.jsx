import { createContext, useState, useEffect } from "react";
import axios from 'axios'
import { toast } from 'react-toastify'

export const PharmacistContext = createContext({
  pToken: '',
  pharmacistId: '',
  setPToken: () => {},
  setPharmacistId: () => {},
  backendUrl: ''
})

const PharmacistContextProvider = (props) => {
    const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000'

    const [pToken, setPToken] = useState('')
    const [pharmacistId, setPharmacistId] = useState('')
    const [dashData, setDashData] = useState(null)
    const [profileData, setProfileData] = useState(null)

    // Initialize from localStorage
    useEffect(() => {
        const token = localStorage.getItem('pToken')
        const pharmId = localStorage.getItem('pharmacistId')
        
        if (token) setPToken(token)
        if (pharmId) setPharmacistId(pharmId)
    }, [])

    const value = {
        pToken, setPToken,
        pharmacistId, setPharmacistId,
        backendUrl,
        dashData,
        profileData
    }

    return (
        <PharmacistContext.Provider value={value}>
            {props.children}
        </PharmacistContext.Provider>
    )
}

export default PharmacistContextProvider
