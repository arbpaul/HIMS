import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { AppDataSource } from "../config/database.js";
import { User } from "../entities/User.js";
import { Doctor } from "../entities/Doctor.js";
import { Appointment } from "../entities/Appointment.js";
import { Patient } from "../entities/Patient.js";
import { Prescription } from "../entities/Prescription.js";
import { PrescriptionMedication } from "../entities/PrescriptionMedication.js";
import { MedicalNote } from "../entities/MedicalNote.js";
import { v2 as cloudinary } from "cloudinary";

// ===========================
// AUTHENTICATION MODULE
// ===========================

// API for doctor Login 
const loginDoctor = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.json({ success: false, message: "Email and password are required" });
        }

        const userRepository = AppDataSource.getRepository(User);
        
        // Find user with Doctor role
        const user = await userRepository.findOne({ 
            where: { 
                email: email,
                role: 'Doctor',
                is_active: true
            },
            relations: ['doctor']
        });

        if (!user || !user.doctor) {
            return res.json({ success: false, message: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (isMatch) {
            const token = jwt.sign(
                { 
                    id: user.id, 
                    doctorId: user.doctor.id,
                    email: user.email,
                    role: user.role 
                }, 
                process.env.JWT_SECRET,
                { expiresIn: '24h' }
            );

            res.json({ 
                success: true, 
                token,
                doctor: {
                    id: user.doctor.id,
                    name: user.name,
                    email: user.email,
                    speciality: user.doctor.speciality,
                    available: user.doctor.available
                }
            });
        } else {
            res.json({ success: false, message: "Invalid credentials" });
        }

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// ===========================
// APPOINTMENT MANAGEMENT MODULE
// ===========================

// API to get doctor appointments for doctor panel
const appointmentsDoctor = async (req, res) => {
    try {
        const { docId } = req.body;
        const { status, date, limit = 50 } = req.query;

        const appointmentRepository = AppDataSource.getRepository(Appointment);
        
        let whereConditions = { doctor_id: parseInt(docId) };
        
        // Filter by status
        if (status === 'completed') whereConditions.is_completed = true;
        if (status === 'cancelled') whereConditions.cancelled = true;
        if (status === 'pending') {
            whereConditions.is_completed = false;
            whereConditions.cancelled = false;
        }
        
        // Filter by date
        if (date) {
            whereConditions.slot_date = date;
        }

        const appointments = await appointmentRepository.find({ 
            where: whereConditions,
            relations: ['patient', 'doctor', 'doctor.user'],
            order: { created_at: 'DESC' },
            take: parseInt(limit)
        });

        // Format appointments for frontend compatibility
        const formattedAppointments = appointments.map(appointment => ({
            _id: appointment.id,
            userId: appointment.patient_id,
            docId: appointment.doctor_id,
            patientData: {
                _id: appointment.patient.id,
                name: appointment.patient.name,
                email: appointment.patient.email,
                phone: appointment.patient.phone,
                image: appointment.patient.image,
                gender: appointment.patient.gender,
                age: appointment.patient.dob ? 
                    Math.floor((new Date() - new Date(appointment.patient.dob)) / (365.25 * 24 * 60 * 60 * 1000)) : 
                    'N/A',
                dob: appointment.patient.dob
            },
            slotDate: appointment.slot_date,
            slotTime: appointment.slot_time,
            amount: appointment.amount,
            date: appointment.created_at,
            cancelled: appointment.cancelled,
            isCompleted: appointment.is_completed,
            payment: appointment.payment,
            type: appointment.type
        }));

        res.json({ success: true, appointments: formattedAppointments });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// API to cancel appointment for doctor panel
const appointmentCancel = async (req, res) => {
    try {
        const { docId, appointmentId, reason } = req.body;

        const appointmentRepository = AppDataSource.getRepository(Appointment);
        const appointmentData = await appointmentRepository.findOne({ 
            where: { id: parseInt(appointmentId) }
        });

        if (appointmentData && appointmentData.doctor_id === parseInt(docId)) {
            await appointmentRepository.update(appointmentId, { 
                cancelled: true,
                // You can add a cancellation reason field to your schema
            });
            return res.json({ success: true, message: 'Appointment Cancelled' });
        }

        res.json({ success: false, message: 'Unauthorized or appointment not found' });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// API to mark appointment completed for doctor panel
const appointmentComplete = async (req, res) => {
    try {
        const { docId, appointmentId } = req.body;

        const appointmentRepository = AppDataSource.getRepository(Appointment);
        const appointmentData = await appointmentRepository.findOne({ 
            where: { id: parseInt(appointmentId) }
        });

        if (appointmentData && appointmentData.doctor_id === parseInt(docId)) {
            await appointmentRepository.update(appointmentId, { is_completed: true });
            return res.json({ success: true, message: 'Appointment Completed' });
        }

        res.json({ success: false, message: 'Unauthorized or appointment not found' });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// API to reschedule appointment
const rescheduleAppointment = async (req, res) => {
    try {
        const { docId, appointmentId, newDate, newTime } = req.body;

        const appointmentRepository = AppDataSource.getRepository(Appointment);
        const appointmentData = await appointmentRepository.findOne({ 
            where: { id: parseInt(appointmentId) }
        });

        if (appointmentData && appointmentData.doctor_id === parseInt(docId)) {
            await appointmentRepository.update(appointmentId, { 
                slot_date: newDate,
                slot_time: newTime
            });
            return res.json({ success: true, message: 'Appointment Rescheduled' });
        }

        res.json({ success: false, message: 'Unauthorized or appointment not found' });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// ===========================
// PATIENT MANAGEMENT MODULE
// ===========================

// API to get doctor's patients
const doctorPatients = async (req, res) => {
  try {
    const { docId } = req.body;
    const { search, limit = 100 } = req.query;

    const appointmentRepository = AppDataSource.getRepository(Appointment);
    
    // Get distinct patients using a simpler approach
    let query = `
      SELECT DISTINCT
        p.id,
        p.name,
        p.email,
        p.phone,
        p.image,
        p.address_line1,
        p.address_line2,
        p.gender,
        p.dob,
        p.created_at,
        p.updated_at,
        MAX(a.created_at) as last_appointment_date,
        COUNT(a.id) as appointment_count
      FROM patients p
      INNER JOIN appointments a ON p.id = a.patient_id
      WHERE a.doctor_id = ?
    `;

    const params = [parseInt(docId)];

    if (search) {
      query += ` AND (p.name LIKE ? OR p.email LIKE ? OR p.phone LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    query += `
      GROUP BY p.id, p.name, p.email, p.phone, p.image, p.address_line1, p.address_line2, p.gender, p.dob, p.created_at, p.updated_at
      ORDER BY last_appointment_date DESC
      LIMIT ?
    `;

    params.push(parseInt(limit));

    const rawResults = await AppDataSource.query(query, params);
    
    // Format patients for frontend
    const patients = await Promise.all(rawResults.map(async (row) => {
      // Get last completed appointment for this patient
      const lastVisit = await appointmentRepository.findOne({
        where: { 
          doctor_id: parseInt(docId),
          patient_id: row.id,
          is_completed: true
        },
        order: { slot_date: 'DESC' }
      });

      return {
        _id: row.id,
        id: row.id,
        name: row.name,
        email: row.email,
        phone: row.phone,
        image: row.image,
        gender: row.gender,
        dob: row.dob,
        lastVisit: lastVisit?.slot_date || null,
        appointmentCount: parseInt(row.appointment_count)
      };
    }));

    res.json({ success: true, patients });

  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// API to get patient medical history
const getPatientHistory = async (req, res) => {
    try {
        const { docId, patientId } = req.body;

        const appointmentRepository = AppDataSource.getRepository(Appointment);
        const prescriptionRepository = AppDataSource.getRepository(Prescription);
        const medicalNoteRepository = AppDataSource.getRepository(MedicalNote);

        // Get patient's appointments with this doctor
        const appointments = await appointmentRepository.find({
            where: { 
                doctor_id: parseInt(docId),
                patient_id: parseInt(patientId)
            },
            order: { created_at: 'DESC' }
        });

        // Get patient's prescriptions from this doctor
        const prescriptions = await prescriptionRepository.find({
            where: { 
                doctor_id: parseInt(docId),
                patient_id: parseInt(patientId)
            },
            relations: ['medications'],
            order: { created_at: 'DESC' }
        });

        // Get medical notes
        const medicalNotes = await medicalNoteRepository.find({
            where: { 
                doctor_id: parseInt(docId),
                patient_id: parseInt(patientId)
            },
            order: { created_at: 'DESC' }
        });

        res.json({ 
            success: true, 
            history: {
                appointments,
                prescriptions,
                medicalNotes
            }
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// ===========================
// PRESCRIPTION MANAGEMENT MODULE
// ===========================

// API to create prescription
const createPrescription = async (req, res) => {
    try {
        const { docId, patientId, appointmentId, medications, notes } = req.body;

        const prescriptionRepository = AppDataSource.getRepository(Prescription);
        const medicationRepository = AppDataSource.getRepository(PrescriptionMedication);

        const queryRunner = AppDataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            // Create prescription
            const prescription = prescriptionRepository.create({
                patient_id: parseInt(patientId),
                doctor_id: parseInt(docId),
                appointment_id: appointmentId ? parseInt(appointmentId) : null,
                prescription_date: new Date(),
                notes: notes || null
            });

            const savedPrescription = await queryRunner.manager.save(prescription);

            // Create prescription medications
            for (const med of medications) {
                const medication = medicationRepository.create({
                    prescription_id: savedPrescription.id,
                    medication_name: med.name,
                    dosage: med.dosage,
                    frequency: med.frequency,
                    duration: med.duration,
                    instructions: med.instructions || null
                });

                await queryRunner.manager.save(medication);
            }

            await queryRunner.commitTransaction();
            res.json({ success: true, message: 'Prescription created successfully' });

        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// API to get doctor's prescriptions
const doctorPrescriptions = async (req, res) => {
    try {
        const { docId } = req.body;
        const { limit = 50 } = req.query;

        const prescriptionRepository = AppDataSource.getRepository(Prescription);
        const prescriptions = await prescriptionRepository.find({
            where: { doctor_id: parseInt(docId) },
            relations: ['patient', 'medications'],
            order: { created_at: 'DESC' },
            take: parseInt(limit)
        });

        res.json({ success: true, prescriptions });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// ===========================
// MEDICAL NOTES MODULE
// ===========================

// API to add medical note
// API to add medical note
const addMedicalNote = async (req, res) => {
  try {
    console.log('=== ADD MEDICAL NOTE DEBUG ===')
    console.log('Request headers:', req.headers)
    console.log('Request body:', req.body)
    console.log('Request params:', req.params)

    const { docId, patientId, noteText, appointmentId } = req.body;

    // Detailed validation with specific error messages
    if (!docId) {
      console.log('Missing docId in request body')
      return res.json({ success: false, message: 'Doctor ID is required' });
    }

    if (!patientId) {
      console.log('Missing patientId in request body')
      return res.json({ success: false, message: 'Patient ID is required' });
    }

    if (!noteText || !noteText.trim()) {
      console.log('Missing or empty noteText')
      return res.json({ success: false, message: 'Note text is required' });
    }

    console.log('Validation passed:', { docId, patientId, noteText })

    const medicalNoteRepository = AppDataSource.getRepository(MedicalNote);
    
    const medicalNote = medicalNoteRepository.create({
      patient_id: parseInt(patientId),
      doctor_id: parseInt(docId),
      appointment_id: appointmentId ? parseInt(appointmentId) : null,
      note_text: noteText.trim()
    });

    const savedNote = await medicalNoteRepository.save(medicalNote);
    console.log('Medical note saved successfully:', savedNote.id);

    res.json({ 
      success: true, 
      message: 'Medical note added successfully', 
      note: savedNote 
    });

  } catch (error) {
    console.error('addMedicalNote error:', error);
    res.json({ success: false, message: error.message });
  }
};

// ===========================
// LabTest Management Module
// ===========================

// API to get patient lab tests
const getPatientLabTests = async (req, res) => {
  try {
    const { docId, patientId } = req.body;

    const labTestRepository = AppDataSource.getRepository(LabTest);
    const patientRepository = AppDataSource.getRepository(Patient);

    // Get patient info
    const patient = await patientRepository.findOne({
      where: { id: parseInt(patientId) }
    });

    if (!patient) {
      return res.json({ success: false, message: 'Patient not found' });
    }

    // Get lab tests for this patient
    const labTests = await labTestRepository.find({
      where: { 
        patient_id: parseInt(patientId),
        doctor_id: parseInt(docId)
      },
      order: { requested_at: 'DESC' }
    });

    // Format lab tests for frontend
    const formattedTests = labTests.map(test => ({
      id: test.id,
      _id: test.id, // Backward compatibility
      name: test.test_name,
      status: test.status,
      urgency: test.urgency,
      requested_at: test.requested_at,
      requestedAt: test.requested_at, // Backward compatibility
      completed_at: test.completed_at,
      notes: test.notes,
      results: test.results
    }));

    // Calculate patient age
    const age = patient.dob ? 
      Math.floor((new Date() - new Date(patient.dob)) / (365.25 * 24 * 60 * 60 * 1000)) : 
      null;

    res.json({ 
      success: true, 
      labTests: formattedTests,
      patient: {
        id: patient.id,
        name: patient.name,
        age: age
      }
    });

  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// API to request lab test
const requestLabTest = async (req, res) => {
  try {
    console.log('=== REQUEST LAB TEST CONTROLLER ===')
    console.log('Headers received:', req.headers)
    console.log('Body received:', req.body)

    const { docId, patientId, testName, urgency, notes } = req.body;

    // Validate required fields
    if (!docId) {
      console.log('Missing docId in request')
      return res.json({ success: false, message: 'Doctor ID is required' });
    }

    if (!patientId) {
      console.log('Missing patientId in request')
      return res.json({ success: false, message: 'Patient ID is required' });
    }

    if (!testName || !testName.trim()) {
      console.log('Missing testName in request')
      return res.json({ success: false, message: 'Test name is required' });
    }

    console.log('Validation passed, creating lab test...')

    const labTestRepository = AppDataSource.getRepository(LabTest);
    
    const labTest = labTestRepository.create({
      patient_id: parseInt(patientId),
      doctor_id: parseInt(docId),
      test_name: testName.trim(),
      status: 'Pending',
      urgency: urgency || 'Normal',
      notes: notes || null,
      requested_at: new Date()
    });

    const savedTest = await labTestRepository.save(labTest);
    console.log('Lab test saved successfully:', savedTest.id)

    res.json({ 
      success: true, 
      message: 'Lab test requested successfully',
      labTest: {
        id: savedTest.id,
        test_name: savedTest.test_name,
        status: savedTest.status,
        urgency: savedTest.urgency,
        requested_at: savedTest.requested_at
      }
    });

  } catch (error) {
    console.error('requestLabTest error:', error);
    res.json({ success: false, message: error.message });
  }
};

// ===========================
// PROFILE MANAGEMENT MODULE
// ===========================

// API to get doctor profile for Doctor Panel
const doctorProfile = async (req, res) => {
    try {
        const { docId } = req.body;

        const doctorRepository = AppDataSource.getRepository(Doctor);
        const profileData = await doctorRepository.findOne({
            where: { id: parseInt(docId) },
            relations: ['user'],
            select: {
                id: true,
                degree: true,
                speciality: true,
                experience: true,
                fees: true,
                about: true,
                address_line1: true,
                address_line2: true,
                available: true,
                user: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true,
                    image: true
                }
            }
        });

        if (!profileData) {
            return res.json({ success: false, message: 'Doctor not found' });
        }

        // Format profile data for frontend compatibility
        const formattedProfile = {
            _id: profileData.id,
            name: profileData.user.name,
            email: profileData.user.email,
            phone: profileData.user.phone,
            image: profileData.user.image,
            degree: profileData.degree,
            speciality: profileData.speciality,
            experience: profileData.experience,
            fees: profileData.fees,
            about: profileData.about,
            address: {
                line1: profileData.address_line1,
                line2: profileData.address_line2
            },
            available: profileData.available
        };

        res.json({ success: true, profileData: formattedProfile });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// API to update doctor profile data from Doctor Panel
const updateDoctorProfile = async (req, res) => {
    try {
        const { docId, fees, address, available, about, name, phone } = req.body;

        const doctorRepository = AppDataSource.getRepository(Doctor);
        const userRepository = AppDataSource.getRepository(User);
        
        // Get current doctor data
        const doctor = await doctorRepository.findOne({
            where: { id: parseInt(docId) },
            relations: ['user']
        });

        if (!doctor) {
            return res.json({ success: false, message: 'Doctor not found' });
        }

        const queryRunner = AppDataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            // Update doctor table
            const doctorUpdateData = {
                fees: fees ? parseFloat(fees) : doctor.fees,
                available: available !== undefined ? available : doctor.available,
                about: about || doctor.about
            };

            // Handle address update
            if (address) {
                if (typeof address === 'string') {
                    doctorUpdateData.address_line1 = address;
                } else {
                    doctorUpdateData.address_line1 = address.line1 || doctor.address_line1;
                    doctorUpdateData.address_line2 = address.line2 || doctor.address_line2;
                }
            }

            await queryRunner.manager.update(Doctor, parseInt(docId), doctorUpdateData);

            // Update user table if name or phone provided
            if (name || phone) {
                const userUpdateData = {};
                if (name) userUpdateData.name = name;
                if (phone) userUpdateData.phone = phone;

                await queryRunner.manager.update(User, doctor.user_id, userUpdateData);
            }

            await queryRunner.commitTransaction();
            res.json({ success: true, message: 'Profile Updated' });

        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// API to update doctor profile image
const updateDoctorImage = async (req, res) => {
    try {
        const { docId } = req.body;
        const imageFile = req.file;

        if (!imageFile) {
            return res.json({ success: false, message: "No image file provided" });
        }

        const doctorRepository = AppDataSource.getRepository(Doctor);
        const userRepository = AppDataSource.getRepository(User);
        
        // Get current doctor data
        const doctor = await doctorRepository.findOne({
            where: { id: parseInt(docId) },
            relations: ['user']
        });

        if (!doctor) {
            return res.json({ success: false, message: 'Doctor not found' });
        }

        // Upload image to cloudinary
        const imageUpload = await cloudinary.uploader.upload(imageFile.path, { 
            resource_type: "image",
            folder: "doctors"
        });
        const imageUrl = imageUpload.secure_url;

        // Update user image
        await userRepository.update(doctor.user_id, { image: imageUrl });

        res.json({ success: true, message: 'Profile image updated', imageUrl });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// ===========================
// PUBLIC API MODULE
// ===========================

// API to get all doctors list for Frontend
const doctorList = async (req, res) => {
    try {
        const doctorRepository = AppDataSource.getRepository(Doctor);
        const doctors = await doctorRepository.find({
            where: { available: true },
            relations: ['user'],
            select: {
                id: true,
                speciality: true,
                degree: true,
                experience: true,
                fees: true,
                about: true,
                available: true,
                user: {
                    id: true,
                    name: true,
                    image: true
                }
            }
        });

        // Format doctors for frontend compatibility
        const formattedDoctors = doctors.map(doctor => ({
            _id: doctor.id,
            name: doctor.user.name,
            image: doctor.user.image,
            speciality: doctor.speciality,
            degree: doctor.degree,
            experience: doctor.experience,
            fees: doctor.fees,
            about: doctor.about,
            available: doctor.available
        }));

        res.json({ success: true, doctors: formattedDoctors });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// ===========================
// AVAILABILITY MODULE
// ===========================

// API to change doctor availability for Admin and Doctor Panel
const changeAvailablity = async (req, res) => {
    try {
        const { docId } = req.body;

        const doctorRepository = AppDataSource.getRepository(Doctor);
        const docData = await doctorRepository.findOne({ 
            where: { id: parseInt(docId) }
        });

        if (!docData) {
            return res.json({ success: false, message: 'Doctor not found' });
        }

        await doctorRepository.update(docId, { available: !docData.available });
        res.json({ 
            success: true, 
            message: `Doctor is now ${!docData.available ? 'available' : 'unavailable'}`,
            available: !docData.available
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// ===========================
// DASHBOARD MODULE
// ===========================

// API to get dashboard data for doctor panel
const doctorDashboard = async (req, res) => {
    try {
        const { docId } = req.body;

        const appointmentRepository = AppDataSource.getRepository(Appointment);
        const prescriptionRepository = AppDataSource.getRepository(Prescription);
        
        // Get all appointments for this doctor
        const appointments = await appointmentRepository.find({ 
            where: { doctor_id: parseInt(docId) },
            relations: ['patient'],
            order: { created_at: 'DESC' }
        });

        // Calculate earnings from completed/paid appointments
        let earnings = 0;
        let todayEarnings = 0;
        let completedAppointments = 0;
        let todayAppointments = 0;
        const today = new Date().toISOString().split('T')[0];

        appointments.forEach((appointment) => {
            if (appointment.is_completed || appointment.payment) {
                earnings += parseFloat(appointment.amount || 0);
                completedAppointments++;
            }
            
            if (appointment.slot_date === today) {
                todayAppointments++;
                if (appointment.is_completed || appointment.payment) {
                    todayEarnings += parseFloat(appointment.amount || 0);
                }
            }
        });

        // Count unique patients
        const uniquePatientIds = [...new Set(appointments.map(app => app.patient_id))];
        const totalPatients = uniquePatientIds.length;

        // Get prescription count
        const prescriptionCount = await prescriptionRepository.count({
            where: { doctor_id: parseInt(docId) }
        });

        // Get upcoming appointments (next 7 days)
        const nextWeek = new Date();
        nextWeek.setDate(nextWeek.getDate() + 7);
        
        const upcomingAppointments = await appointmentRepository.find({
            where: {
                doctor_id: parseInt(docId),
                cancelled: false,
                is_completed: false
            },
            relations: ['patient'],
            order: { slot_date: 'ASC', slot_time: 'ASC' },
            take: 10
        });

        // Get latest 5 appointments for display
        const latestAppointments = appointments.slice(0, 5).map(appointment => ({
            _id: appointment.id,
            patientData: {
                name: appointment.patient.name,
                image: appointment.patient.image,
                age: appointment.patient.dob ? 
                    Math.floor((new Date() - new Date(appointment.patient.dob)) / (365.25 * 24 * 60 * 60 * 1000)) : 
                    'N/A'
            },
            slotDate: appointment.slot_date,
            slotTime: appointment.slot_time,
            amount: appointment.amount,
            cancelled: appointment.cancelled,
            isCompleted: appointment.is_completed,
            payment: appointment.payment
        }));

        // Format upcoming appointments
        const formattedUpcoming = upcomingAppointments.map(appointment => ({
            _id: appointment.id,
            patientData: {
                name: appointment.patient.name,
                image: appointment.patient.image
            },
            slotDate: appointment.slot_date,
            slotTime: appointment.slot_time,
            amount: appointment.amount
        }));

        const dashData = {
            earnings,
            todayEarnings,
            appointments: appointments.length,
            todayAppointments,
            completedAppointments,
            patients: totalPatients,
            prescriptions: prescriptionCount,
            latestAppointments,
            upcomingAppointments: formattedUpcoming
        };

        res.json({ success: true, dashData });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

const getPatientNotes = async (req, res) => {
  try {
    console.log('=== GET PATIENT NOTES ===')
    console.log('Request body:', req.body)

    const { docId, patientId } = req.body;

    // Validation
    if (!docId) {
      return res.json({ success: false, message: 'Doctor ID is required' });
    }

    if (!patientId) {
      return res.json({ success: false, message: 'Patient ID is required' });
    }

    const medicalNoteRepository = AppDataSource.getRepository(MedicalNote);
    const patientRepository = AppDataSource.getRepository(Patient);

    // Get patient info
    const patient = await patientRepository.findOne({
      where: { id: parseInt(patientId) }
    });

    if (!patient) {
      return res.json({ success: false, message: 'Patient not found' });
    }

    // Get medical notes for this patient from this doctor
    const notes = await medicalNoteRepository.find({
      where: { 
        doctor_id: parseInt(docId),
        patient_id: parseInt(patientId)
      },
      relations: ['doctor', 'doctor.user'],
      order: { created_at: 'DESC' }
    });

    console.log(`Found ${notes.length} notes for patient ${patientId}`);

    // Format notes for frontend
    const formattedNotes = notes.map(note => ({
      id: note.id,
      _id: note.id, // Backward compatibility
      note_text: note.note_text,
      text: note.note_text, // Alternative field name
      created_at: note.created_at,
      createdAt: note.created_at, // Backward compatibility
      appointment_id: note.appointment_id,
      doctor_name: note.doctor?.user?.name || 'Doctor'
    }));

    // Calculate patient age
    const age = patient.dob ? 
      Math.floor((new Date() - new Date(patient.dob)) / (365.25 * 24 * 60 * 60 * 1000)) : 
      null;

    res.json({ 
      success: true, 
      notes: formattedNotes,
      patient: {
        id: patient.id,
        name: patient.name,
        email: patient.email,
        phone: patient.phone,
        age: age,
        dob: patient.dob
      }
    });

  } catch (error) {
    console.error('getPatientNotes error:', error);
    res.json({ success: false, message: error.message });
  }
};

export {
    // Authentication
    loginDoctor,
    
    // Appointment Management
    appointmentsDoctor,
    appointmentCancel,
    appointmentComplete,
    rescheduleAppointment,
    getPatientNotes,
    
    // Patient Management
    doctorPatients,
    getPatientHistory,
    
    // Prescription Management
    createPrescription,
    doctorPrescriptions,
    
    // Medical Notes
    addMedicalNote,
    
    // Profile Management
    doctorProfile,
    updateDoctorProfile,
    updateDoctorImage,
    
    // Public APIs
    doctorList,
    
    // Availability
    changeAvailablity,
    
    // Dashboard
    doctorDashboard,

    // Lab Tests
    getPatientLabTests,
    requestLabTest
};
