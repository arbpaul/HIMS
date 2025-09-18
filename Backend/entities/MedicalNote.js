import { EntitySchema } from 'typeorm'

export const MedicalNote = new EntitySchema({
  name: 'MedicalNote',
  tableName: 'medical_notes',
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
    note_text: {
      type: 'text',
    },
    created_at: {
      type: 'timestamp',
      default: () => 'CURRENT_TIMESTAMP',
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
  },
})
