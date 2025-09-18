import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'  // ✅ Use HashRouter
import App from './App.jsx'
import './index.css'

// Import Context Providers
import AppContextProvider from './context/AppContext.jsx'
import AdminContextProvider from './context/AdminContext.jsx'
import DoctorContextProvider from './context/DoctorContext.jsx'
import ReceptionistContextProvider from './context/ReceptionistContext.jsx'
import PharmacistContextProvider from './context/PharmacistContext.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>  {/* ✅ Changed from BrowserRouter */}
      <AppContextProvider>
        <AdminContextProvider>
          <DoctorContextProvider>
            <ReceptionistContextProvider>
              <PharmacistContextProvider>
                <App />
              </PharmacistContextProvider>
            </ReceptionistContextProvider>
          </DoctorContextProvider>
        </AdminContextProvider>
      </AppContextProvider>
    </HashRouter>
  </React.StrictMode>,
)
