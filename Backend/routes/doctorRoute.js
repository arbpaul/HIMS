import express from 'express';
import { 
    loginDoctor,
    appointmentsDoctor,
    appointmentCancel,
    appointmentComplete,
    rescheduleAppointment,
    doctorPatients,
    getPatientHistory,
    getPatientNotes,
    createPrescription,
    doctorPrescriptions,
    addMedicalNote,
    doctorList,
    changeAvailablity,
    doctorDashboard,
    doctorProfile,
    updateDoctorProfile,
    updateDoctorImage,
    requestLabTest,
    getPatientLabTests
} from '../controllers/doctorController.js';
import authDoctor from '../middleware/authDoctor.js';
import upload from '../middleware/multer.js';

const doctorRouter = express.Router();

// ===========================
// PUBLIC ROUTES
// ===========================
doctorRouter.post("/login", loginDoctor);
doctorRouter.get("/list", doctorList);

// ===========================
// AUTHENTICATED ROUTES
// ===========================

// Dashboard
doctorRouter.post("/dashboard", authDoctor, doctorDashboard);

// Appointments
doctorRouter.post("/appointments", authDoctor, appointmentsDoctor);
doctorRouter.post("/cancel-appointment", authDoctor, appointmentCancel);
doctorRouter.post("/complete-appointment", authDoctor, appointmentComplete);
doctorRouter.post("/reschedule-appointment", authDoctor, rescheduleAppointment);

// Patient Management
doctorRouter.post("/patients", authDoctor, doctorPatients);
doctorRouter.post("/patient-history", authDoctor, getPatientHistory);
doctorRouter.post("/patient-notes", authDoctor, getPatientNotes);

// Lab Tests
doctorRouter.post("/request-lab-test", authDoctor, requestLabTest);
doctorRouter.post("/patient-lab-tests", authDoctor, getPatientLabTests);

// Prescriptions
doctorRouter.post("/create-prescription", authDoctor, createPrescription);
doctorRouter.post("/prescriptions", authDoctor, doctorPrescriptions);

// Medical Notes
doctorRouter.post("/add-medical-note", authDoctor, addMedicalNote);

// Profile Management
doctorRouter.post("/profile", authDoctor, doctorProfile);
doctorRouter.post("/update-profile", authDoctor, updateDoctorProfile);
doctorRouter.post("/update-image", authDoctor, upload.single('image'), updateDoctorImage);

// Availability
doctorRouter.post("/change-availability", authDoctor, changeAvailablity);

export default doctorRouter;
