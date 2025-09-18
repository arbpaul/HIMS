import { EntitySchema } from 'typeorm'

export const Prescription = new EntitySchema({
  name: 'Prescription',
  tableName: 'prescriptions',
  columns: {
    id: {
      type: 'int',
      primary: true,
      generated: true,
    },
    patient_id: {
      type: 'int',
    },
    doctor_id: {
      type: 'int',
    },
    appointment_id: {
      type: 'int',
      nullable: true,
    },
    prescription_date: {
      type: 'date',
    },
    notes: {
      type: 'text',
      nullable: true,
    },
    fulfilled: {
      type: 'boolean',
      default: false,
    },
    created_at: {
      type: 'timestamp',
      default: () => 'CURRENT_TIMESTAMP',
    },
    updated_at: {
      type: 'timestamp',
      default: () => 'CURRENT_TIMESTAMP',
      onUpdate: 'CURRENT_TIMESTAMP',
    },
  },
  relations: {
    patient: {
      type: 'many-to-one',
      target: 'Patient',
      joinColumn: { name: 'patient_id' },
    },
    doctor: {
      type: 'many-to-one',
      target: 'Doctor',
      joinColumn: { name: 'doctor_id' },
    },
    appointment: {
      type: 'many-to-one',
      target: 'Appointment',
      joinColumn: { name: 'appointment_id' },
    },
    medications: {
      type: 'one-to-many',
      target: 'PrescriptionMedication',
      inverseSide: 'prescription',
    },
  },
})
