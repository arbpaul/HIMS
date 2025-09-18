import { EntitySchema } from 'typeorm'

export const Appointment = new EntitySchema({
  name: 'Appointment',
  tableName: 'appointments',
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
    slot_date: {
      type: 'varchar',
      length: 20,
    },
    slot_time: {
      type: 'varchar',
      length: 10,
    },
    amount: {
      type: 'decimal',
      precision: 10,
      scale: 2,
      default: 0.00,
    },
    date: {
      type: 'datetime',
    },
    cancelled: {
      type: 'boolean',
      default: false,
    },
    is_completed: {
      type: 'boolean',
      default: false,
    },
    payment: {
      type: 'boolean',
      default: false,
    },
    type: {
      type: 'varchar',
      length: 50,
      default: 'Consultation',
    },
    // ADD THESE MISSING COLUMNS
    checked_in: {
      type: 'boolean',
      default: false,
    },
    check_in_time: {
      type: 'datetime',
      nullable: true,
    },
    check_out_time: {
      type: 'datetime',
      nullable: true,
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
  },
})
