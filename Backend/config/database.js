import { DataSource } from 'typeorm'

// Import all your entities using named imports (not default imports)
import { User } from '../entities/User.js'
import { Doctor } from '../entities/Doctor.js'
import { Patient } from '../entities/Patient.js'
import { Appointment } from '../entities/Appointment.js'
import { Department } from '../entities/Department.js'
import { Prescription } from '../entities/Prescription.js'
import { PrescriptionMedication } from '../entities/PrescriptionMedication.js'
import { MedicalNote } from '../entities/MedicalNote.js'
import { LabTest } from '../entities/LabTest.js'
import { Inventory } from '../entities/Inventory.js'
import { Invoice } from '../entities/Invoice.js'
import { InvoiceItem } from '../entities/InvoiceItem.js'
import { HospitalSettings } from '../entities/HospitalSetting.js'
import { UserToken } from '../entities/UserToken.js'
import { Visitor } from '../entities/Visitor.js'
import { Billing } from '../entities/Billing.js'
import { Receptionist } from '../entities/Receptionist.js'
import { BillingItem } from '../entities/BillingItem.js'
import { PaymentTransaction } from '../entities/PaymentTransaction.js'

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE || 'hospital_management_system',
  synchronize: false, // Set to false since tables already exist
  logging: process.env.NODE_ENV === 'development',
  entities: [
    User, Doctor, Patient, Appointment, Department,
    Prescription, PrescriptionMedication, MedicalNote,
    LabTest, Inventory, Invoice, InvoiceItem,
    HospitalSettings, UserToken, Visitor, Billing, Receptionist, BillingItem,
        PaymentTransaction
  ],
  timezone: '+05:30', // IST timezone
})

export default AppDataSource
