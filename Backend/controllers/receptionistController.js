import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { AppDataSource } from '../config/database.js';
import { User } from '../entities/User.js';
import { Receptionist } from '../entities/Receptionist.js';
import { Patient } from '../entities/Patient.js';
import { Appointment } from '../entities/Appointment.js';
import { Doctor } from '../entities/Doctor.js';
import { Billing } from '../entities/Billing.js';
import { Visitor } from '../entities/Visitor.js';

// API for receptionist login
const receptionistLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        console.log('Receptionist login attempt:', { email });

        const userRepository = AppDataSource.getRepository(User);
        
        // This should now work with the proper relation defined
        const user = await userRepository.findOne({
            where: { email, role: 'Receptionist' },
            relations: ['receptionist']  // Make sure this matches the relation name in User entity
        });

        if (!user || !user.receptionist) {
            return res.json({ success: false, message: 'Invalid credentials or user not found' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.json({ success: false, message: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { 
                id: user.id, 
                receptionistId: user.receptionist.id, 
                role: 'Receptionist' 
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        console.log('Receptionist login successful:', { 
            id: user.receptionist.id, 
            name: user.name 
        });

        res.json({
            success: true,
            token,
            receptionist: {
                id: user.receptionist.id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        console.error('Receptionist login error:', error);
        res.json({ success: false, message: error.message });
    }
};
// API for receptionist dashboard data
const receptionistDashboard = async (req, res) => {
    try {
        const appointmentRepository = AppDataSource.getRepository(Appointment);
        const patientRepository = AppDataSource.getRepository(Patient);
        const billingRepository = AppDataSource.getRepository(Billing);

        const today = new Date().toISOString().split('T')[0];

        // Get today's appointments COUNT
        const todaysAppointments = await appointmentRepository.count({
            where: { slot_date: today }
        });

        // Get waiting patients (checked in but not completed)
        const waitingPatients = await appointmentRepository.count({
            where: { 
                slot_date: today, 
                checked_in: true,  // Add this condition
                is_completed: false, 
                cancelled: false 
            }
        });

        // Get new patients count (fix date comparison)
        const newPatients = await patientRepository
            .createQueryBuilder("patient")
            .where("DATE(patient.created_at) = :today", { today })
            .getCount();

        // Get today's revenue
        const todaysRevenue = await billingRepository
            .createQueryBuilder("billing")
            .select("SUM(billing.total_amount)", "total")
            .where("DATE(billing.created_at) = :today", { today })
            .getRawOne();

        // Get TODAY'S APPOINTMENTS LIST (not just recent ones)
        const todaysAppointmentsList = await appointmentRepository.find({
            where: { slot_date: today },
            relations: ['patient', 'doctor', 'doctor.user'],
            order: { slot_time: 'ASC' }
        });

        // Get waiting list (checked in patients)
        const waitingList = await appointmentRepository.find({
            where: { 
                slot_date: today,
                checked_in: true,
                is_completed: false,
                cancelled: false 
            },
            relations: ['patient', 'doctor', 'doctor.user'],
            order: { check_in_time: 'ASC' }
        });

        // Recent appointments for activity feed
        const recentAppointments = await appointmentRepository.find({
            take: 5,
            order: { created_at: 'DESC' },
            relations: ['patient', 'doctor', 'doctor.user']
        });

        // Handle visitors data (create empty array if table doesn't exist)
        let visitors = [];
        try {
            const visitorRepository = AppDataSource.getRepository('Visitor');
            visitors = await visitorRepository.find({
                where: { 
                    visit_date: today,
                    status: 'waiting' 
                },
                order: { visit_time: 'DESC' }
            });
        } catch (visitorError) {
            console.log('Visitors table not found or error:', visitorError.message);
            // Continue with empty visitors array
        }

        res.json({
            success: true,
            dashData: {
                todaysAppointments,
                waitingPatients,
                newPatients,
                todaysRevenue: todaysRevenue?.total || 0,
                recentAppointments: recentAppointments.map(apt => ({
                    id: apt.id,
                    patientName: apt.patient?.name || 'Unknown Patient',
                    doctorName: apt.doctor?.user?.name || 'Unknown Doctor',
                    slot_date: apt.slot_date,
                    slot_time: apt.slot_time,
                    status: apt.is_completed ? 'Completed' : (apt.cancelled ? 'Cancelled' : 'Pending')
                }))
            },
            // TODAY'S APPOINTMENTS LIST for the dashboard
            appointments: todaysAppointmentsList.map(apt => ({
                id: apt.id,
                patient_id: apt.patient_id,
                doctor_id: apt.doctor_id,
                slot_date: apt.slot_date,
                slot_time: apt.slot_time,
                checked_in: apt.checked_in || false,  // Handle null values
                check_in_time: apt.check_in_time,
                is_completed: apt.is_completed || false,
                cancelled: apt.cancelled || false,
                patient: {
                    name: apt.patient?.name || 'Unknown Patient',
                    phone: apt.patient?.phone || '',
                    email: apt.patient?.email || ''
                },
                doctor: {
                    user: {
                        name: apt.doctor?.user?.name || 'Unknown Doctor'
                    },
                    speciality: apt.doctor?.speciality || ''
                }
            })),
            // WAITING LIST for dashboard
            waitingList: waitingList.map(apt => ({
                id: apt.id,
                patient_id: apt.patient_id,
                doctor_id: apt.doctor_id,
                check_in_time: apt.check_in_time,
                patient: {
                    name: apt.patient?.name || 'Unknown Patient'
                },
                doctor: {
                    user: {
                        name: apt.doctor?.user?.name || 'Unknown Doctor'
                    }
                }
            })),
            // VISITORS DATA
            visitors: visitors.map(visitor => ({
                id: visitor.id,
                name: visitor.name || 'Unknown Visitor',
                email: visitor.email || '',
                phone: visitor.phone || '',
                purpose: visitor.purpose || '',
                visit_time: visitor.visit_time
            }))
        });

    } catch (error) {
        console.error('Dashboard Error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to load dashboard data',
            error: error.message 
        });
    }
};

// API to get all doctors
const getAllDoctors = async (req, res) => {
    try {
        const doctorRepository = AppDataSource.getRepository(Doctor);
        const doctors = await doctorRepository.find({
            relations: ['user'],
            where: { 
                // Add any conditions if needed, like active status
                // is_active: true 
            },
            order: { 
                created_at: 'DESC' 
            }
        });

        const doctorsData = doctors.map(doctor => ({
            id: doctor.id,
            name: doctor.user?.name || 'Unknown Doctor',
            speciality: doctor.speciality || 'General',
            fees: doctor.fees || 0,
            email: doctor.user?.email || '',
            phone: doctor.user?.phone || ''
        }));

        res.json({ 
            success: true, 
            doctors: doctorsData 
        });
    } catch (error) {
        console.error('Get doctors error:', error);
        res.json({ 
            success: false, 
            message: 'Failed to fetch doctors',
            error: error.message 
        });
    }
};

// API for patient registration
const patientRegistration = async (req, res) => {
    try {
        const { name, email, phone, dob, gender, address_line1, address_line2, emergency_contact } = req.body;

        const patientRepository = AppDataSource.getRepository(Patient);
        
        // Check if patient already exists
        const existingPatient = await patientRepository.findOne({
            where: [
                { email },
                { phone }
            ]
        });

        if (existingPatient) {
            return res.json({ success: false, message: 'Patient already exists with this email or phone' });
        }

        const patient = patientRepository.create({
            name,
            email,
            phone,
            dob,
            gender,
            address_line1,
            address_line2,
            emergency_contact
        });

        const savedPatient = await patientRepository.save(patient);

        res.json({
            success: true,
            message: 'Patient registered successfully',
            patient: {
                id: savedPatient.id,
                name: savedPatient.name,
                email: savedPatient.email,
                phone: savedPatient.phone
            }
        });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// API to update patient information
const updatePatientInfo = async (req, res) => {
    try {
        const { patientId, name, email, phone, dob, gender, address_line1, address_line2, emergency_contact } = req.body;

        const patientRepository = AppDataSource.getRepository(Patient);
        const patient = await patientRepository.findOne({ where: { id: patientId } });

        if (!patient) {
            return res.json({ success: false, message: 'Patient not found' });
        }

        await patientRepository.update(patientId, {
            name,
            email,
            phone,
            dob,
            gender,
            address_line1,
            address_line2,
            emergency_contact
        });

        res.json({ success: true, message: 'Patient information updated successfully' });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// API to get all patients
const getAllPatients = async (req, res) => {
    try {
        const { page = 1, limit = 20 } = req.body;

        const patientRepository = AppDataSource.getRepository(Patient);
        const [patients, total] = await patientRepository.findAndCount({
            skip: (page - 1) * limit,
            take: limit,
            order: { created_at: 'DESC' }
        });

        res.json({
            success: true,
            patients,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            totalPatients: total
        });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// API to search patients
const searchPatients = async (req, res) => {
    try {
        const { searchTerm } = req.body;

        const patientRepository = AppDataSource.getRepository(Patient);
        const patients = await patientRepository
            .createQueryBuilder("patient")
            .where("patient.name ILIKE :searchTerm", { searchTerm: `%${searchTerm}%` })
            .orWhere("patient.email ILIKE :searchTerm", { searchTerm: `%${searchTerm}%` })
            .orWhere("patient.phone ILIKE :searchTerm", { searchTerm: `%${searchTerm}%` })
            .take(10)
            .getMany();

        res.json({ success: true, patients });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// API to manage appointments
const manageAppointments = async (req, res) => {
    try {
        const { date, doctorId, status } = req.body;

        const appointmentRepository = AppDataSource.getRepository(Appointment);
        let query = appointmentRepository
            .createQueryBuilder("appointment")
            .leftJoinAndSelect("appointment.patient", "patient")
            .leftJoinAndSelect("appointment.doctor", "doctor")
            .leftJoinAndSelect("doctor.user", "user")
            .orderBy("appointment.slot_date", "DESC")
            .addOrderBy("appointment.slot_time", "ASC");

        if (date) {
            query = query.where("appointment.slot_date = :date", { date });
        }

        if (doctorId) {
            query = query.andWhere("appointment.doctor_id = :doctorId", { doctorId });
        }

        if (status) {
            if (status === 'completed') {
                query = query.andWhere("appointment.is_completed = true");
            } else if (status === 'cancelled') {
                query = query.andWhere("appointment.cancelled = true");
            } else if (status === 'pending') {
                query = query.andWhere("appointment.is_completed = false")
                           .andWhere("appointment.cancelled = false");
            }
        }

        const appointments = await query.take(50).getMany();

        res.json({ success: true, appointments });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// API to book appointment
const bookAppointment = async (req, res) => {
    try {
        const { patientId, doctorId, slotDate, slotTime, appointmentType = 'OPD' } = req.body;

        const appointmentRepository = AppDataSource.getRepository(Appointment);
        const doctorRepository = AppDataSource.getRepository(Doctor);

        // Check if slot is available
        const existingAppointment = await appointmentRepository.findOne({
            where: {
                doctor_id: doctorId,
                slot_date: slotDate,
                slot_time: slotTime,
                cancelled: false
            }
        });

        if (existingAppointment) {
            return res.json({ success: false, message: 'This slot is already booked' });
        }

        // Get doctor's fee
        const doctor = await doctorRepository.findOne({ where: { id: doctorId } });
        
        const appointment = appointmentRepository.create({
            patient_id: patientId,
            doctor_id: doctorId,
            slot_date: slotDate,
            slot_time: slotTime,
            amount: doctor.fees,
            type: appointmentType,
            date: new Date()
        });

        const savedAppointment = await appointmentRepository.save(appointment);

        res.json({
            success: true,
            message: 'Appointment booked successfully',
            appointmentId: savedAppointment.id
        });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// API to cancel appointment
const cancelAppointment = async (req, res) => {
    try {
        const { appointmentId } = req.body;

        const appointmentRepository = AppDataSource.getRepository(Appointment);
        await appointmentRepository.update(appointmentId, { cancelled: true });

        res.json({ success: true, message: 'Appointment cancelled successfully' });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// API to reschedule appointment
const rescheduleAppointment = async (req, res) => {
    try {
        const { appointmentId, newDate, newTime } = req.body;

        const appointmentRepository = AppDataSource.getRepository(Appointment);
        
        // Check if new slot is available
        const appointment = await appointmentRepository.findOne({ where: { id: appointmentId } });
        const existingAppointment = await appointmentRepository.findOne({
            where: {
                doctor_id: appointment.doctor_id,
                slot_date: newDate,
                slot_time: newTime,
                cancelled: false,
                id: appointmentId // Exclude current appointment
            }
        });

        if (existingAppointment) {
            return res.json({ success: false, message: 'New slot is already booked' });
        }

        await appointmentRepository.update(appointmentId, {
            slot_date: newDate,
            slot_time: newTime
        });

        res.json({ success: true, message: 'Appointment rescheduled successfully' });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// API for patient check-in
const checkInPatient = async (req, res) => {
    try {
        const { appointmentId } = req.body;

        const appointmentRepository = AppDataSource.getRepository(Appointment);
        await appointmentRepository.update(appointmentId, {
            checked_in: true,
            check_in_time: new Date()
        });

        res.json({ success: true, message: 'Patient checked in successfully' });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// API for patient check-out
const checkOutPatient = async (req, res) => {
    try {
        const { appointmentId } = req.body;

        const appointmentRepository = AppDataSource.getRepository(Appointment);
        await appointmentRepository.update(appointmentId, {
            is_completed: true,
            check_out_time: new Date()
        });

        res.json({ success: true, message: 'Patient checked out successfully' });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// API for billing management
const receptionistBilling = async (req, res) => {
    try {
        const { date, patientId, status } = req.body;

        const billingRepository = AppDataSource.getRepository(Billing);
        let query = billingRepository
            .createQueryBuilder("billing")
            .leftJoinAndSelect("billing.patient", "patient")
            .leftJoinAndSelect("billing.appointment", "appointment")
            .orderBy("billing.created_at", "DESC");

        if (date) {
            query = query.where("DATE(billing.created_at) = :date", { date });
        }

        if (patientId) {
            query = query.andWhere("billing.patient_id = :patientId", { patientId });
        }

        if (status) {
            query = query.andWhere("billing.payment_status = :status", { status });
        }

        const bills = await query.take(50).getMany();

        res.json({ success: true, bills });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// API to generate bill
const generateBill = async (req, res) => {
    try {
        const { appointmentId, services, discount = 0, tax = 0 } = req.body;

        const appointmentRepository = AppDataSource.getRepository(Appointment);
        const billingRepository = AppDataSource.getRepository(Billing);

        const appointment = await appointmentRepository.findOne({
            where: { id: appointmentId },
            relations: ['patient', 'doctor']
        });

        if (!appointment) {
            return res.json({ success: false, message: 'Appointment not found' });
        }

        let totalAmount = appointment.amount;
        
        // Add additional services
        if (services && services.length > 0) {
            totalAmount += services.reduce((sum, service) => sum + service.amount, 0);
        }

        // Apply discount and tax
        const discountAmount = (totalAmount * discount) / 100;
        const taxAmount = ((totalAmount - discountAmount) * tax) / 100;
        const finalAmount = totalAmount - discountAmount + taxAmount;

        const bill = billingRepository.create({
            patient_id: appointment.patient_id,
            appointment_id: appointmentId,
            consultation_fee: appointment.amount,
            additional_services: JSON.stringify(services || []),
            discount_percentage: discount,
            tax_percentage: tax,
            discount_amount: discountAmount,
            tax_amount: taxAmount,
            total_amount: finalAmount,
            payment_status: 'Pending'
        });

        const savedBill = await billingRepository.save(bill);

        res.json({
            success: true,
            message: 'Bill generated successfully',
            billId: savedBill.id,
            totalAmount: finalAmount
        });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// API to process payment
const processPayment = async (req, res) => {
    try {
        const { billId, paymentMethod, paidAmount, paymentReference } = req.body;

        const billingRepository = AppDataSource.getRepository(Billing);
        await billingRepository.update(billId, {
            payment_status: 'Paid',
            payment_method: paymentMethod,
            paid_amount: paidAmount,
            payment_reference: paymentReference,
            payment_date: new Date()
        });

        res.json({ success: true, message: 'Payment processed successfully' });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// API for visitor management
const visitorManagement = async (req, res) => {
    try {
        const visitorRepository = AppDataSource.getRepository(Visitor);
        const visitors = await visitorRepository.find({
            where: { check_out_time: null },
            order: { check_in_time: 'DESC' }
        });

        res.json({ success: true, visitors });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// API to add visitor
const addVisitor = async (req, res) => {
    try {
        const { name, phone, purpose, patientName, relationship } = req.body;

        const visitorRepository = AppDataSource.getRepository(Visitor);
        const visitor = visitorRepository.create({
            name,
            phone,
            purpose,
            patient_name: patientName,
            relationship,
            check_in_time: new Date()
        });

        const savedVisitor = await visitorRepository.save(visitor);

        res.json({
            success: true,
            message: 'Visitor registered successfully',
            visitorId: savedVisitor.id
        });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// API to remove visitor
const removeVisitor = async (req, res) => {
    try {
        const { visitorId } = req.body;

        const visitorRepository = AppDataSource.getRepository(Visitor);
        await visitorRepository.update(visitorId, {
            check_out_time: new Date()
        });

        res.json({ success: true, message: 'Visitor checked out successfully' });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// API to get doctor availability
const getDoctorAvailability = async (req, res) => {
    try {
        const { doctorId, date } = req.body;

        const appointmentRepository = AppDataSource.getRepository(Appointment);
        const bookedSlots = await appointmentRepository.find({
            where: {
                doctor_id: doctorId,
                slot_date: date,
                cancelled: false
            },
            select: ['slot_time']
        });

        const bookedTimes = bookedSlots.map(slot => slot.slot_time);

        // Generate available slots (9 AM to 5 PM, 30-minute intervals)
        const allSlots = [];
        for (let hour = 9; hour < 17; hour++) {
            allSlots.push(`${hour.toString().padStart(2, '0')}:00`);
            allSlots.push(`${hour.toString().padStart(2, '0')}:30`);
        }

        const availableSlots = allSlots.filter(slot => !bookedTimes.includes(slot));

        res.json({ success: true, availableSlots });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// API to get today's appointments
const getTodaysAppointments = async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];

        const appointmentRepository = AppDataSource.getRepository(Appointment);
        const appointments = await appointmentRepository.find({
            where: { slot_date: today },
            relations: ['patient', 'doctor', 'doctor.user'],
            order: { slot_time: 'ASC' }
        });

        res.json({ success: true, appointments });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// API to get waiting list
const getWaitingList = async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];

        const appointmentRepository = AppDataSource.getRepository(Appointment);
        const waitingPatients = await appointmentRepository.find({
            where: {
                slot_date: today,
                is_completed: false,
                cancelled: false,
                checked_in: true
            },
            relations: ['patient', 'doctor', 'doctor.user'],
            order: { slot_time: 'ASC' }
        });

        res.json({ success: true, waitingPatients });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// API for reports
const receptionistReports = async (req, res) => {
    try {
        const { reportType, startDate, endDate } = req.body;

        const appointmentRepository = AppDataSource.getRepository(Appointment);
        const patientRepository = AppDataSource.getRepository(Patient);
        const billingRepository = AppDataSource.getRepository(Billing);

        let reportData = {};

        switch (reportType) {
            case 'appointments':
                reportData = await appointmentRepository
                    .createQueryBuilder("appointment")
                    .select([
                        "DATE(appointment.slot_date) as date",
                        "COUNT(*) as total_appointments",
                        "SUM(CASE WHEN appointment.is_completed = true THEN 1 ELSE 0 END) as completed",
                        "SUM(CASE WHEN appointment.cancelled = true THEN 1 ELSE 0 END) as cancelled"
                    ])
                    .where("appointment.slot_date BETWEEN :startDate AND :endDate", { startDate, endDate })
                    .groupBy("DATE(appointment.slot_date)")
                    .getRawMany();
                break;

            case 'revenue':
                reportData = await billingRepository
                    .createQueryBuilder("billing")
                    .select([
                        "DATE(billing.created_at) as date",
                        "COUNT(*) as total_bills",
                        "SUM(billing.total_amount) as total_revenue",
                        "SUM(CASE WHEN billing.payment_status = 'Paid' THEN billing.total_amount ELSE 0 END) as collected_revenue"
                    ])
                    .where("DATE(billing.created_at) BETWEEN :startDate AND :endDate", { startDate, endDate })
                    .groupBy("DATE(billing.created_at)")
                    .getRawMany();
                break;

            case 'patients':
                reportData = await patientRepository
                    .createQueryBuilder("patient")
                    .select([
                        "DATE(patient.created_at) as date",
                        "COUNT(*) as new_patients"
                    ])
                    .where("DATE(patient.created_at) BETWEEN :startDate AND :endDate", { startDate, endDate })
                    .groupBy("DATE(patient.created_at)")
                    .getRawMany();
                break;
        }

        res.json({ success: true, reportData });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// API to get receptionist profile
const getReceptionistProfile = async (req, res) => {
    try {
        const { recId } = req.body;

        const receptionistRepository = AppDataSource.getRepository(Receptionist);
        const receptionist = await receptionistRepository.findOne({
            where: { id: recId },
            relations: ['user']
        });

        if (!receptionist) {
            return res.json({ success: false, message: 'Receptionist not found' });
        }

        const profileData = {
            id: receptionist.id,
            name: receptionist.user.name,
            email: receptionist.user.email,
            phone: receptionist.user.phone,
            image: receptionist.user.image,
            department: receptionist.department,
            shift: receptionist.shift,
            address_line1: receptionist.address_line1,
            address_line2: receptionist.address_line2
        };

        res.json({ success: true, profileData });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// API to update receptionist profile
const updateReceptionistProfile = async (req, res) => {
    try {
        const { recId, department, shift, address_line1, address_line2 } = req.body;

        const receptionistRepository = AppDataSource.getRepository(Receptionist);
        await receptionistRepository.update(recId, {
            department,
            shift,
            address_line1,
            address_line2
        });

        res.json({ success: true, message: 'Profile updated successfully' });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// API to update receptionist image
const updateReceptionistImage = async (req, res) => {
    try {
        const { recId } = req.body;
        const imageFile = req.file;

        if (!imageFile) {
            return res.json({ success: false, message: 'No image file provided' });
        }

        const userRepository = AppDataSource.getRepository(User);
        const receptionistRepository = AppDataSource.getRepository(Receptionist);
        
        const receptionist = await receptionistRepository.findOne({
            where: { id: recId },
            relations: ['user']
        });

        if (!receptionist) {
            return res.json({ success: false, message: 'Receptionist not found' });
        }

        const imageUrl = imageFile.path; // Cloudinary URL if using cloudinary
        
        await userRepository.update(receptionist.user.id, {
            image: imageUrl
        });

        res.json({ success: true, message: 'Profile image updated successfully' });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// API to send SMS reminder
const sendSMSReminder = async (req, res) => {
    try {
        const { appointmentId, message } = req.body;

        const appointmentRepository = AppDataSource.getRepository(Appointment);
        const appointment = await appointmentRepository.findOne({
            where: { id: appointmentId },
            relations: ['patient']
        });

        if (!appointment) {
            return res.json({ success: false, message: 'Appointment not found' });
        }

        // Integrate with SMS service (Twilio, etc.)
        // This is a placeholder - implement actual SMS sending logic
        console.log(`Sending SMS to ${appointment.patient.phone}: ${message}`);

        res.json({ success: true, message: 'SMS reminder sent successfully' });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

// Export all functions
export {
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
};
