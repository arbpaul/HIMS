import express from 'express';
import { 
    loginAdmin, 
    appointmentsAdmin, 
    appointmentCancel, 
    appointmentComplete,
    addDoctor, 
    allDoctors, 
    updateDoctor,
    deleteDoctor,
    adminDashboard,
    allPatients,
    getPatientById,
    updatePatient,
    deletePatient,
    allDepartments,
    addDepartment,
    updateDepartment,
    deleteDepartment,
    allPrescriptions,
    updatePrescriptionStatus,
    inventoryList,
    addInventoryItem,
    updateInventoryItem,
    lowStockItems,
    allInvoices,
    createInvoice,
    updateInvoiceStatus,
    hospitalSettings,
    updateHospitalSettings,
    getReportsData,
    getAllUsers,
    updateUserRole,
    updateUserStatus,
    deleteUser
} from '../controllers/adminController.js';
import { changeAvailablity } from '../controllers/doctorController.js';
import authAdmin from '../middleware/authAdmin.js';
import upload from '../middleware/multer.js';

const adminRouter = express.Router();

// ===========================
// EXISTING ROUTES (UNCHANGED)
// ===========================
adminRouter.post("/login", loginAdmin);
adminRouter.post("/add-doctor", authAdmin, upload.single('image'), addDoctor);
adminRouter.get("/appointments", authAdmin, appointmentsAdmin);
adminRouter.post("/cancel-appointment", authAdmin, appointmentCancel);
adminRouter.get("/all-doctors", authAdmin, allDoctors);
adminRouter.post("/change-availability", authAdmin, changeAvailablity);
adminRouter.get("/dashboard", authAdmin, adminDashboard);

// ===========================
// NEW APPOINTMENTS MANAGEMENT
// ===========================
adminRouter.post("/complete-appointment", authAdmin, appointmentComplete);

// ===========================
// EXTENDED DOCTORS MANAGEMENT
// ===========================
adminRouter.put("/update-doctor/:id", authAdmin, upload.single('image'), updateDoctor);
adminRouter.delete("/delete-doctor/:id", authAdmin, deleteDoctor);

// ===========================
// PATIENTS MANAGEMENT
// ===========================
adminRouter.get("/all-patients", authAdmin, allPatients);
adminRouter.get("/patient/:id", authAdmin, getPatientById);
adminRouter.put("/update-patient/:id", authAdmin, updatePatient);
adminRouter.delete("/delete-patient/:id", authAdmin, deletePatient);

// ===========================
// DEPARTMENTS MANAGEMENT
// ===========================
adminRouter.get("/departments", authAdmin, allDepartments);
adminRouter.post("/add-department", authAdmin, addDepartment);
adminRouter.put("/update-department/:id", authAdmin, updateDepartment);
adminRouter.delete("/delete-department/:id", authAdmin, deleteDepartment);
adminRouter.get('/reports', authAdmin, getReportsData);
// ===========================
// PRESCRIPTIONS MANAGEMENT
// ===========================
adminRouter.get("/prescriptions", authAdmin, allPrescriptions);
adminRouter.patch("/prescription-status/:id", authAdmin, updatePrescriptionStatus);

// ===========================
// PHARMACY INVENTORY
// ===========================
adminRouter.get("/inventory", authAdmin, inventoryList);
adminRouter.post("/add-inventory", authAdmin, addInventoryItem);
adminRouter.put("/update-inventory/:id", authAdmin, updateInventoryItem);
adminRouter.get("/low-stock", authAdmin, lowStockItems);

// ===========================
// BILLING & INVOICES
// ===========================
adminRouter.get("/invoices", authAdmin, allInvoices);
adminRouter.post("/create-invoice", authAdmin, createInvoice);
adminRouter.patch("/invoice-status/:id", authAdmin, updateInvoiceStatus);

// ===========================
// HOSPITAL SETTINGS
// ===========================
adminRouter.get("/settings", authAdmin, hospitalSettings);
adminRouter.put("/update-settings", authAdmin, updateHospitalSettings);

// ===========================
// ADD THESE NEW USER MANAGEMENT ROUTES
// ===========================
adminRouter.get("/users", authAdmin, getAllUsers);
adminRouter.patch("/users/:id/role", authAdmin, updateUserRole);
adminRouter.patch("/users/:id/status", authAdmin, updateUserStatus);
adminRouter.delete("/users/:id", authAdmin, deleteUser);

export default adminRouter;
