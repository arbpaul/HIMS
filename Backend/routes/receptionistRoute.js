import express from 'express';
import {
   receptionistLogin,
    receptionistDashboard,
    patientRegistration,
    updatePatientInfo,
    getAllPatients,
    searchPatients,
    manageAppointments,
    bookAppointment,
    cancelAppointment,
    rescheduleAppointment,
    checkInPatient,
    checkOutPatient,
    receptionistBilling,
    generateBill,
    processPayment,
    receptionistReports,
    getReceptionistProfile,
    updateReceptionistProfile,
    updateReceptionistImage,
    visitorManagement,
    addVisitor,
    removeVisitor,
    getDoctorAvailability,
    getTodaysAppointments,
    getWaitingList,
    sendSMSReminder,
    getAllDoctors
} from '../controllers/receptionistController.js';
import authReceptionist from '../middleware/authReceptionist.js';
import upload from '../middleware/multer.js';

const receptionistRouter = express.Router();

// ===========================
// PUBLIC ROUTES
// ===========================
receptionistRouter.post("/login", receptionistLogin);

// ===========================
// AUTHENTICATED ROUTES
// ===========================

// Dashboard
receptionistRouter.post("/dashboard", authReceptionist, receptionistDashboard);

// Patient Management
receptionistRouter.post("/patient-registration", authReceptionist, patientRegistration);
receptionistRouter.post("/update-patient", authReceptionist, updatePatientInfo);
receptionistRouter.post("/get-all-patients", authReceptionist, getAllPatients);
receptionistRouter.post("/search-patients", authReceptionist, searchPatients);

// Appointment Management
receptionistRouter.post("/appointments", authReceptionist, manageAppointments);
receptionistRouter.post("/book-appointment", authReceptionist, bookAppointment);
receptionistRouter.post("/cancel-appointment", authReceptionist, cancelAppointment);
receptionistRouter.post("/reschedule-appointment", authReceptionist, rescheduleAppointment);
receptionistRouter.post("/todays-appointments", authReceptionist, getTodaysAppointments);
receptionistRouter.post("/doctor-availability", authReceptionist, getDoctorAvailability);
receptionistRouter.post('/doctors', authReceptionist, getAllDoctors);
// receptionistRouter.post("/appointment-slots", authReceptionist, getAppointmentSlots);

// Patient Check-in/Check-out
receptionistRouter.post("/check-in-patient", authReceptionist, checkInPatient);
receptionistRouter.post("/check-out-patient", authReceptionist, checkOutPatient);
receptionistRouter.post("/waiting-list", authReceptionist, getWaitingList);

// Billing Management
receptionistRouter.post("/billing", authReceptionist, receptionistBilling);
receptionistRouter.post("/generate-bill", authReceptionist, generateBill);
receptionistRouter.post("/process-payment", authReceptionist, processPayment);
// receptionistRouter.post("/print-bill", authReceptionist, printBill);

// Visitor Management
receptionistRouter.post("/visitor-management", authReceptionist, visitorManagement);
receptionistRouter.post("/add-visitor", authReceptionist, addVisitor);
receptionistRouter.post("/remove-visitor", authReceptionist, removeVisitor);

// Communication
receptionistRouter.post("/send-sms-reminder", authReceptionist, sendSMSReminder);

// Reports
receptionistRouter.post("/reports", authReceptionist, receptionistReports);
// receptionistRouter.post("/export-reports", authReceptionist, exportReports);

// Profile Management
receptionistRouter.post("/profile", authReceptionist, getReceptionistProfile);
receptionistRouter.post("/update-profile", authReceptionist, updateReceptionistProfile);
receptionistRouter.post("/update-image", authReceptionist, upload.single('image'), updateReceptionistImage);

export default receptionistRouter;
