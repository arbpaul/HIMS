import { createContext, useState } from "react";
import axios from 'axios';
import { toast } from 'react-toastify';

export const AdminContext = createContext();

const AdminContextProvider = (props) => {
    const [aToken, setAToken] = useState(localStorage.getItem('aToken') ? localStorage.getItem('aToken') : '');
    const [doctors, setDoctors] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [dashData, setDashData] = useState(false);

    // Make sure backendUrl is properly defined
    const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';

    // Existing functions (keep your current implementations)
    const getAllDoctors = async () => {
        try {
            const { data } = await axios.get(backendUrl + '/api/admin/all-doctors', { headers: { aToken } });
            if (data.success) {
                setDoctors(data.doctors);
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
    };

    const changeAvailability = async (docId) => {
        try {
            const { data } = await axios.post(backendUrl + '/api/admin/change-availability', { docId }, { headers: { aToken } });
            if (data.success) {
                toast.success(data.message);
                getAllDoctors();
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
    };

    const getAllAppointments = async () => {
        try {
            const { data } = await axios.get(backendUrl + '/api/admin/appointments', { headers: { aToken } });
            if (data.success) {
                setAppointments(data.appointments);
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
    };

    const cancelAppointment = async (appointmentId) => {
        try {
            const { data } = await axios.post(backendUrl + '/api/admin/cancel-appointment', { appointmentId }, { headers: { aToken } });
            if (data.success) {
                toast.success(data.message);
                getAllAppointments();
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
    };

    const getDashData = async () => {
        try {
            const { data } = await axios.get(backendUrl + '/api/admin/dashboard', { headers: { aToken } });
            if (data.success) {
                setDashData(data.dashData);
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
    };

    // ADD THESE MISSING FUNCTIONS:

    // Patient Management Functions
    const getAllPatients = async () => {
        try {
            const { data } = await axios.get(backendUrl + '/api/admin/all-patients', { headers: { aToken } });
            if (data.success) {
                return data.patients;
            } else {
                toast.error(data.message);
                return [];
            }
        } catch (error) {
            toast.error(error.message);
            return [];
        }
    };

    // Invoice/Billing Functions
    const getAllInvoices = async () => {
        try {
            const { data } = await axios.get(backendUrl + '/api/admin/invoices', { headers: { aToken } });
            if (data.success) {
                return data.invoices;
            } else {
                toast.error(data.message);
                return [];
            }
        } catch (error) {
            toast.error(error.message);
            return [];
        }
    };

    const createInvoice = async (invoiceData) => {
        try {
            const { data } = await axios.post(backendUrl + '/api/admin/create-invoice', invoiceData, { headers: { aToken } });
            if (data.success) {
                toast.success('Invoice created successfully');
                return data;
            } else {
                toast.error(data.message);
                return null;
            }
        } catch (error) {
            toast.error(error.message);
            return null;
        }
    };

    // User Management Functions
    const getAllUsers = async () => {
        try {
            const { data } = await axios.get(backendUrl + '/api/admin/all-users', { headers: { aToken } });
            if (data.success) {
                return data.users;
            } else {
                toast.error(data.message);
                return [];
            }
        } catch (error) {
            toast.error(error.message);
            return [];
        }
    };

    // Department Functions
    const getAllDepartments = async () => {
        try {
            const { data } = await axios.get(backendUrl + '/api/admin/departments', { headers: { aToken } });
            if (data.success) {
                return data.departments;
            } else {
                toast.error(data.message);
                return [];
            }
        } catch (error) {
            toast.error(error.message);
            return [];
        }
    };

    const addDepartment = async (deptData) => {
        try {
            const { data } = await axios.post(backendUrl + '/api/admin/add-department', deptData, { headers: { aToken } });
            if (data.success) {
                toast.success('Department added successfully');
                return data;
            } else {
                toast.error(data.message);
                return null;
            }
        } catch (error) {
            toast.error(error.message);
            return null;
        }
    };

    // Inventory Functions
    const getAllInventory = async () => {
        try {
            const { data } = await axios.get(backendUrl + '/api/admin/inventory', { headers: { aToken } });
            if (data.success) {
                return data.inventory;
            } else {
                toast.error(data.message);
                return [];
            }
        } catch (error) {
            toast.error(error.message);
            return [];
        }
    };

    const value = {
        aToken,
        setAToken,
        backendUrl,
        doctors,
        getAllDoctors,
        changeAvailability,
        appointments,
        setAppointments,
        getAllAppointments,
        cancelAppointment,
        dashData,
        getDashData,
        // Add the missing functions to context value
        getAllPatients,
        getAllInvoices,
        createInvoice,
        getAllUsers,
        getAllDepartments,
        addDepartment,
        getAllInventory
    };

    return (
        <AdminContext.Provider value={value}>
            {props.children}
        </AdminContext.Provider>
    );
};

export default AdminContextProvider;
