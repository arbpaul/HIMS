import jwt from "jsonwebtoken";
import { AppDataSource } from '../config/database.js';
import { Appointment } from '../entities/Appointment.js';
import { Doctor } from '../entities/Doctor.js';
import { User } from '../entities/User.js';
import { Patient } from '../entities/Patient.js';
import { Department } from '../entities/Department.js';
import { Prescription } from '../entities/Prescription.js';
import { PrescriptionMedication } from '../entities/PrescriptionMedication.js';
import { Inventory } from '../entities/Inventory.js';
import { Invoice } from '../entities/Invoice.js';
import { InvoiceItem } from '../entities/InvoiceItem.js';
import { HospitalSettings } from '../entities/HospitalSetting.js';
import bcrypt from "bcrypt";
import validator from "validator";
import { v2 as cloudinary } from "cloudinary";
import { Between } from "typeorm";

// ===========================
// AUTHENTICATION
// ===========================
const loginAdmin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.json({ success: false, message: "Email and password are required" });
        }

        const userRepository = AppDataSource.getRepository(User);

        const adminUser = await userRepository.findOne({
            where: {
                email: email,
                role: 'Admin',
                is_active: true
            }
        });

        if (!adminUser) {
            return res.json({ success: false, message: "Invalid credentials" });
        }

        const isPasswordValid = await bcrypt.compare(password, adminUser.password);
        if (!isPasswordValid) {
            return res.json({ success: false, message: "Invalid credentials" });
        }

        const token = jwt.sign(
            {
                userId: adminUser.id,
                email: adminUser.email,
                role: adminUser.role
            },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            success: true,
            token,
            admin: {
                id: adminUser.id,
                name: adminUser.name,
                email: adminUser.email
            }
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// ===========================
// DASHBOARD
// ===========================
const adminDashboard = async (req, res) => {
    try {
        const doctorRepository = AppDataSource.getRepository(Doctor);
        const patientRepository = AppDataSource.getRepository(Patient);
        const appointmentRepository = AppDataSource.getRepository(Appointment);

        const doctorsCount = await doctorRepository.count();
        const patientsCount = await patientRepository.count();
        const appointmentsCount = await appointmentRepository.count();
        const todayAppointments = await appointmentRepository.count({
            where: { slot_date: new Date().toISOString().split('T')[0] }
        });

        const latestAppointments = await appointmentRepository.find({
            relations: ['patient', 'doctor', 'doctor.user'],
            order: { created_at: 'DESC' },
            take: 5
        });

        const dashData = {
            doctors: doctorsCount,
            appointments: appointmentsCount,
            patients: patientsCount,
            todayAppointments: todayAppointments,
            latestAppointments: latestAppointments
        };

        res.json({ success: true, dashData });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// ===========================
// APPOINTMENTS MANAGEMENT
// ===========================
const appointmentsAdmin = async (req, res) => {
    try {
        const appointmentRepository = AppDataSource.getRepository(Appointment);
        const appointments = await appointmentRepository.find({
            relations: ['patient', 'doctor', 'doctor.user'],
            order: { created_at: 'DESC' }
        });

        res.json({ success: true, appointments });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

const appointmentCancel = async (req, res) => {
    try {
        const { appointmentId } = req.body;
        const appointmentRepository = AppDataSource.getRepository(Appointment);

        await appointmentRepository.update(appointmentId, { cancelled: true });

        res.json({ success: true, message: 'Appointment Cancelled' });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

const appointmentComplete = async (req, res) => {
    try {
        const { appointmentId } = req.body;
        const appointmentRepository = AppDataSource.getRepository(Appointment);

        await appointmentRepository.update(appointmentId, { is_completed: true });

        res.json({ success: true, message: 'Appointment Completed' });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

const addDoctor = async (req, res) => {
    try {
        const { name, email, password, speciality, degree, experience, about, fees, address } = req.body;
        const imageFile = req.file;

        if (!name || !email || !password || !speciality || !degree || !experience || !about || !fees || !address) {
            return res.json({ success: false, message: "Missing Details" });
        }

        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: "Please enter a valid email" });
        }

        if (password.length < 8) {
            return res.json({ success: false, message: "Please enter a strong password" });
        }

        const userRepository = AppDataSource.getRepository(User);
        const doctorRepository = AppDataSource.getRepository(Doctor);

        const existingUser = await userRepository.findOne({ where: { email } });
        if (existingUser) {
            return res.json({ success: false, message: "Email already registered" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const imageUpload = await cloudinary.uploader.upload(imageFile.path, { resource_type: "image" });
        const imageUrl = imageUpload.secure_url;

        const addressData = JSON.parse(address);

        const queryRunner = AppDataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const userData = {
                name,
                email,
                password: hashedPassword,
                role: 'Doctor',
                image: imageUrl
            };

            const newUser = queryRunner.manager.create(User, userData);
            const savedUser = await queryRunner.manager.save(User, newUser);

            const newDoctor = queryRunner.manager.create(Doctor, {
                user_id: savedUser.id,
                degree,
                speciality,
                experience: parseInt(experience),
                fees: parseFloat(fees),
                about,
                address_line1: addressData.line1 || '',
                address_line2: addressData.line2 || '',
                available: true
            });
            await queryRunner.manager.save(Doctor, newDoctor);

            await queryRunner.commitTransaction();
            res.json({ success: true, message: 'Doctor Added' });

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

const allDoctors = async (req, res) => {
    try {
        const doctorRepository = AppDataSource.getRepository(Doctor);
        const doctors = await doctorRepository.find({
            relations: ['user']
        });

        const formattedDoctors = doctors.map(doctor => ({
            _id: doctor.id,
            name: doctor.user.name,
            email: doctor.user.email,
            image: doctor.user.image,
            speciality: doctor.speciality,
            degree: doctor.degree,
            experience: doctor.experience,
            fees: doctor.fees,
            about: doctor.about,
            available: doctor.available,
            address: {
                line1: doctor.address_line1,
                line2: doctor.address_line2
            },
            date: doctor.created_at
        }));

        res.json({ success: true, doctors: formattedDoctors });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

const updateDoctor = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, speciality, degree, experience, about, fees, address, available } = req.body;

        const userRepository = AppDataSource.getRepository(User);
        const doctorRepository = AppDataSource.getRepository(Doctor);

        const doctor = await doctorRepository.findOne({
            where: { id: parseInt(id) },
            relations: ['user']
        });

        if (!doctor) {
            return res.json({ success: false, message: "Doctor not found" });
        }

        const queryRunner = AppDataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            // Update user table
            await queryRunner.manager.update(User, doctor.user_id, {
                name,
                email
            });

            // Update doctor table
            const addressData = typeof address === 'string' ? JSON.parse(address) : address;
            await queryRunner.manager.update(Doctor, id, {
                degree,
                speciality,
                experience: parseInt(experience),
                fees: parseFloat(fees),
                about,
                address_line1: addressData?.line1 || '',
                address_line2: addressData?.line2 || '',
                available: available !== undefined ? available : doctor.available
            });

            await queryRunner.commitTransaction();
            res.json({ success: true, message: 'Doctor Updated' });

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

const deleteDoctor = async (req, res) => {
    try {
        const { id } = req.params;

        const doctorRepository = AppDataSource.getRepository(Doctor);
        const userRepository = AppDataSource.getRepository(User);

        const doctor = await doctorRepository.findOne({
            where: { id: parseInt(id) }
        });

        if (!doctor) {
            return res.json({ success: false, message: "Doctor not found" });
        }

        // Delete doctor record (user will be deleted via cascade)
        await userRepository.delete(doctor.user_id);

        res.json({ success: true, message: 'Doctor Deleted' });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

const doctorAvailability = async (req, res) => {
    try {
        const { id } = req.params;
        const { available } = req.body;

        const doctorRepository = AppDataSource.getRepository(Doctor);
        await doctorRepository.update(id, { available });

        res.json({ success: true, message: 'Availability Updated' });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// ===========================
// PATIENTS MANAGEMENT
// ===========================
const allPatients = async (req, res) => {
    try {
        const patientRepository = AppDataSource.getRepository(Patient);
        const patients = await patientRepository.find({
            order: { created_at: 'DESC' }
        });

        res.json({ success: true, patients });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

const getPatientById = async (req, res) => {
    try {
        const { id } = req.params;
        const patientRepository = AppDataSource.getRepository(Patient);

        const patient = await patientRepository.findOne({
            where: { id: parseInt(id) },
            relations: ['appointments', 'prescriptions']
        });

        if (!patient) {
            return res.json({ success: false, message: "Patient not found" });
        }

        res.json({ success: true, patient });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

const updatePatient = async (req, res) => {
    try {
        const { id } = req.params;
        const patientRepository = AppDataSource.getRepository(Patient);

        await patientRepository.update(id, req.body);

        res.json({ success: true, message: 'Patient Updated' });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

const deletePatient = async (req, res) => {
    try {
        const { id } = req.params;
        const patientRepository = AppDataSource.getRepository(Patient);

        await patientRepository.delete(id);

        res.json({ success: true, message: 'Patient Deleted' });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// ===========================
// DEPARTMENTS MANAGEMENT
// ===========================
const allDepartments = async (req, res) => {
    try {
        const departmentRepository = AppDataSource.getRepository(Department);
        const departments = await departmentRepository.find({
            relations: ['headDoctor', 'headDoctor.user']
        });

        res.json({ success: true, departments });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

const addDepartment = async (req, res) => {
    try {
        const { name, description, head_doctor_id, capacity } = req.body;

        if (!name) {
            return res.json({ success: false, message: "Department name is required" });
        }

        const departmentRepository = AppDataSource.getRepository(Department);

        const existingDepartment = await departmentRepository.findOne({ where: { name } });
        if (existingDepartment) {
            return res.json({ success: false, message: "Department already exists" });
        }

        const departmentData = {
            name,
            description,
            head_doctor_id: head_doctor_id || null,
            capacity: parseInt(capacity) || 0
        };

        const department = departmentRepository.create(departmentData);
        await departmentRepository.save(department);

        res.json({ success: true, message: 'Department Added' });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

const updateDepartment = async (req, res) => {
    try {
        const { id } = req.params;
        const departmentRepository = AppDataSource.getRepository(Department);

        await departmentRepository.update(id, req.body);

        res.json({ success: true, message: 'Department Updated' });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

const deleteDepartment = async (req, res) => {
    try {
        const { id } = req.params;
        const departmentRepository = AppDataSource.getRepository(Department);

        await departmentRepository.delete(id);

        res.json({ success: true, message: 'Department Deleted' });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// ===========================
// PRESCRIPTIONS MANAGEMENT
// ===========================
const allPrescriptions = async (req, res) => {
    try {
        const prescriptionRepository = AppDataSource.getRepository(Prescription);
        const prescriptions = await prescriptionRepository.find({
            relations: ['patient', 'doctor', 'doctor.user', 'medications'],
            order: { created_at: 'DESC' }
        });

        res.json({ success: true, prescriptions });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

const updatePrescriptionStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { fulfilled } = req.body;

        const prescriptionRepository = AppDataSource.getRepository(Prescription);
        await prescriptionRepository.update(id, { fulfilled });

        res.json({ success: true, message: 'Prescription Status Updated' });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// ===========================
// PHARMACY INVENTORY
// ===========================
const inventoryList = async (req, res) => {
    try {
        const inventoryRepository = AppDataSource.getRepository(Inventory);
        const inventory = await inventoryRepository.find({
            order: { medicine_name: 'ASC' }
        });

        res.json({ success: true, inventory });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

const addInventoryItem = async (req, res) => {
    try {
        const inventoryRepository = AppDataSource.getRepository(Inventory);
        const item = inventoryRepository.create(req.body);
        await inventoryRepository.save(item);

        res.json({ success: true, message: 'Inventory Item Added' });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

const updateInventoryItem = async (req, res) => {
    try {
        const { id } = req.params;
        const inventoryRepository = AppDataSource.getRepository(Inventory);

        await inventoryRepository.update(id, req.body);

        res.json({ success: true, message: 'Inventory Item Updated' });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

const lowStockItems = async (req, res) => {
    try {
        const inventoryRepository = AppDataSource.getRepository(Inventory);
        const lowStock = await inventoryRepository
            .createQueryBuilder('inventory')
            .where('inventory.quantity <= inventory.minimum_stock')
            .getMany();

        res.json({ success: true, lowStock });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// ===========================
// BILLING & INVOICES
// ===========================
const allInvoices = async (req, res) => {
    try {
        const invoiceRepository = AppDataSource.getRepository(Invoice);
        const invoices = await invoiceRepository.find({
            relations: ['patient', 'doctor', 'doctor.user', 'items'],
            order: { created_at: 'DESC' }
        });

        res.json({ success: true, invoices });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

const createInvoice = async (req, res) => {
    try {
        const { patient_id, doctor_id, items, invoice_date, due_date, notes } = req.body;

        const invoiceRepository = AppDataSource.getRepository(Invoice);
        const itemRepository = AppDataSource.getRepository(InvoiceItem);

        // Generate invoice number
        const invoiceCount = await invoiceRepository.count();
        const invoiceNumber = `INV-${Date.now()}-${invoiceCount + 1}`;

        // Calculate total amount
        const totalAmount = items.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0);

        // Create invoice entity using repository.create()
        const invoice = invoiceRepository.create({
            patient_id: parseInt(patient_id),
            doctor_id: doctor_id ? parseInt(doctor_id) : null,
            invoice_number: invoiceNumber,
            total_amount: totalAmount,
            invoice_date: new Date(invoice_date),
            due_date: due_date ? new Date(due_date) : null,
            notes: notes || null,
            status: 'Pending'
        });

        // Save invoice
        const savedInvoice = await invoiceRepository.save(invoice);

        // Create and save invoice items
        const invoiceItems = items.map(item => itemRepository.create({
            invoice_id: savedInvoice.id,
            item_type: item.item_type,
            item_name: item.item_name,
            quantity: parseInt(item.quantity),
            unit_price: parseFloat(item.unit_price),
            total_price: parseFloat(item.quantity) * parseFloat(item.unit_price)
        }));

        // Save all items at once
        await itemRepository.save(invoiceItems);

        res.json({ success: true, message: 'Invoice Created', invoiceNumber });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

const updateInvoiceStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, paid_amount, payment_method } = req.body;

        const invoiceRepository = AppDataSource.getRepository(Invoice);

        // Use repository.update() for partial updates
        const updateData = { status };
        if (paid_amount) updateData.paid_amount = parseFloat(paid_amount);
        if (payment_method) updateData.payment_method = payment_method;

        await invoiceRepository.update(parseInt(id), updateData);

        res.json({ success: true, message: 'Invoice Status Updated' });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};
// ===========================
// User Management
// ===========================

// API to get all users
const getAllUsers = async (req, res) => {
    try {
        const userRepository = AppDataSource.getRepository(User);
        const users = await userRepository.find({
            order: { created_at: 'DESC' },
            relations: ['doctor'] // Include doctor relation if needed
        });

        // Format users for frontend
        const formattedUsers = users.map(user => ({
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            role: user.role,
            image: user.image,
            is_active: user.is_active,
            created_at: user.created_at,
            updated_at: user.updated_at
        }));

        res.json({ success: true, users: formattedUsers });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// API to update user role
const updateUserRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        if (!['Admin', 'Doctor', 'Receptionist', 'Pharmacist'].includes(role)) {
            return res.json({ success: false, message: 'Invalid role specified' });
        }

        const userRepository = AppDataSource.getRepository(User);
        const user = await userRepository.findOne({ where: { id: parseInt(id) } });

        if (!user) {
            return res.json({ success: false, message: 'User not found' });
        }

        await userRepository.update(id, { role });

        res.json({ success: true, message: 'User role updated successfully' });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// API to toggle user status
const updateUserStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { is_active } = req.body;

        const userRepository = AppDataSource.getRepository(User);
        const user = await userRepository.findOne({ where: { id: parseInt(id) } });

        if (!user) {
            return res.json({ success: false, message: 'User not found' });
        }

        await userRepository.update(id, { is_active });

        res.json({
            success: true,
            message: `User ${is_active ? 'activated' : 'deactivated'} successfully`
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

// API to delete user
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        const userRepository = AppDataSource.getRepository(User);
        const user = await userRepository.findOne({ where: { id: parseInt(id) } });

        if (!user) {
            return res.json({ success: false, message: 'User not found' });
        }

        // Check if user is the last admin
        if (user.role === 'Admin') {
            const adminCount = await userRepository.count({ where: { role: 'Admin' } });
            if (adminCount <= 1) {
                return res.json({
                    success: false,
                    message: 'Cannot delete the last admin user'
                });
            }
        }

        await userRepository.delete(id);

        res.json({ success: true, message: 'User deleted successfully' });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};


// ===========================
// HOSPITAL SETTINGS
// ===========================
const hospitalSettings = async (req, res) => {
    try {
        const settingsRepository = AppDataSource.getRepository(HospitalSettings);
        const settings = await settingsRepository.findOne({ where: { id: 1 } });

        res.json({ success: true, settings });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

const updateHospitalSettings = async (req, res) => {
    try {
        const settingsRepository = AppDataSource.getRepository(HospitalSettings);

        // Check if settings exist, if not create them
        let settings = await settingsRepository.findOne({ where: { id: 1 } });

        if (!settings) {
            settings = settingsRepository.create({ id: 1, ...req.body });
            await settingsRepository.save(settings);
        } else {
            await settingsRepository.update(1, req.body);
        }

        res.json({ success: true, message: 'Settings Updated' });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};


// API to get reports data
const getReportsData = async (req, res) => {
    try {
        const { period = 'month' } = req.query;

        const now = new Date();
        let startDate;
        const endDate = new Date();

        // Calculate date range based on period
        switch (period) {
            case 'week':
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case 'month':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
            case 'year':
                startDate = new Date(now.getFullYear(), 0, 1);
                break;
            default:
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        }

        const appointmentRepository = AppDataSource.getRepository(Appointment);
        const patientRepository = AppDataSource.getRepository(Patient);
        const doctorRepository = AppDataSource.getRepository(Doctor);
        const invoiceRepository = AppDataSource.getRepository(Invoice);
        const invoiceItemRepository = AppDataSource.getRepository(InvoiceItem);

        // Get counts using proper Between syntax
        const totalAppointments = await appointmentRepository.count({
            where: {
                created_at: Between(startDate, endDate)
            }
        });

        const newPatients = await patientRepository.count({
            where: {
                created_at: Between(startDate, endDate)
            }
        });

        const activeDoctors = await doctorRepository.count({
            where: { available: true }
        });

        // Get revenue using QueryBuilder (for complex aggregations)
        const revenueData = await invoiceRepository
            .createQueryBuilder('invoice')
            .select('SUM(CASE WHEN invoice.status = :status THEN invoice.total_amount ELSE 0 END)', 'totalRevenue')
            .where('invoice.invoice_date BETWEEN :start AND :end', {
                start: startDate,
                end: endDate,
                status: 'Paid'
            })
            .getRawOne();

        const totalRevenue = parseFloat(revenueData?.totalRevenue || 0);

        // Get revenue breakdown by item type
        const revenueBreakdown = await invoiceItemRepository
            .createQueryBuilder('item')
            .leftJoin('item.invoice', 'invoice')
            .select('item.item_type', 'type')
            .addSelect('SUM(item.total_price)', 'amount')
            .where('invoice.status = :status', { status: 'Paid' })
            .andWhere('invoice.invoice_date BETWEEN :start AND :end', { start: startDate, end: endDate })
            .groupBy('item.item_type')
            .getRawMany();

        const consultationRevenue = parseFloat(
            revenueBreakdown.find(r => r.type === 'Consultation')?.amount || 0
        );
        const pharmacyRevenue = parseFloat(
            revenueBreakdown.find(r => r.type === 'Medicine')?.amount || 0
        );
        const labRevenue = parseFloat(
            revenueBreakdown.find(r => r.type === 'Lab Test')?.amount || 0
        );
        const otherRevenue = parseFloat(
            revenueBreakdown.find(r => r.type === 'Other')?.amount || 0
        );

        // Get appointment status breakdown
        const completedAppointments = await appointmentRepository.count({
            where: {
                is_completed: true,
                cancelled: false,
                created_at: Between(startDate, endDate)
            }
        });

        const cancelledAppointments = await appointmentRepository.count({
            where: {
                cancelled: true,
                created_at: Between(startDate, endDate)
            }
        });

        const pendingAppointments = totalAppointments - completedAppointments - cancelledAppointments;

        // Get department statistics using raw query
        const departmentStats = await AppDataSource.query(`
      SELECT d.name, COUNT(a.id) as count
      FROM appointments a
      LEFT JOIN doctors doc ON a.doctor_id = doc.id
      LEFT JOIN departments d ON d.head_doctor_id = doc.id
      WHERE a.created_at BETWEEN ? AND ? 
      AND d.name IS NOT NULL
      GROUP BY d.name
    `, [startDate, endDate]);

        // Calculate growth percentages (simplified)
        const appointmentGrowth = 12;
        const revenueGrowth = 8;
        const patientGrowth = 15;

        // Recent activity (you can make this dynamic)
        const recentActivity = [
            {
                type: 'appointment',
                message: `${totalAppointments} appointments scheduled this ${period}`,
                time: '1 hour ago'
            },
            {
                type: 'payment',
                message: `${totalRevenue.toFixed(2)} revenue generated`,
                time: '2 hours ago'
            },
            {
                type: 'doctor',
                message: `${activeDoctors} doctors currently active`,
                time: '3 hours ago'
            }
        ];

        const reportsData = {
            totalAppointments,
            totalRevenue,
            newPatients,
            activeDoctors,
            consultationRevenue,
            pharmacyRevenue,
            labRevenue,
            otherRevenue,
            completedAppointments,
            pendingAppointments,
            cancelledAppointments,
            departmentStats: departmentStats.map(dept => ({
                name: dept.name,
                count: parseInt(dept.count)
            })),
            appointmentGrowth,
            revenueGrowth,
            patientGrowth,
            recentActivity,
            period
        };

        res.json({ success: true, reportsData });

    } catch (error) {
        console.error('Reports error:', error);
        res.json({ success: false, message: error.message });
    }
};

export {
    loginAdmin,
    appointmentsAdmin,
    appointmentCancel,
    appointmentComplete,
    addDoctor,
    allDoctors,
    updateDoctor,
    deleteDoctor,
    doctorAvailability,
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

};
