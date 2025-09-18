import { createContext } from 'react'

export const AppContext = createContext()

const AppContextProvider = ({ children }) => {
  const currency = import.meta.env.VITE_CURRENCY
  const backendUrl = import.meta.env.VITE_BACKEND_URL

  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

  // Format slot date strings (e.g. "20_01_2000" → "20 Jan 2000")
  const slotDateFormat = slotDate => {
    const [day, m, year] = slotDate.split('_')
    return `${day} ${months[+m]} ${year}`
  }

  // Calculate age from ISO date string (e.g. "2000-01-20")
  const calculateAge = dob => {
    const birth = new Date(dob)
    return new Date().getFullYear() - birth.getFullYear()
  }

  // Format a JavaScript Date into a human-readable string
  const formatDate = date => {
    const d = new Date(date)
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`
  }

  // Format a number into a currency string
  const formatCurrency = amount => {
    return `${currency} ${Number(amount).toFixed(2)}`
  }

  const value = {
    backendUrl,
    currency,
    slotDateFormat,
    calculateAge,
    formatDate,
    formatCurrency
  }

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

export default AppContextProvider
