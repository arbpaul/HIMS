import { EntitySchema } from 'typeorm'

export const Patient = new EntitySchema({
  name: 'Patient',
  tableName: 'patients',
  columns: {
    id: {
      type: 'int',
      primary: true,
      generated: true,
    },
    name: {
      type: 'varchar',
      length: 100,
    },
    email: {
      type: 'varchar',
      length: 100,
      nullable: true,
    },
    phone: {
      type: 'varchar',
      length: 20,
      nullable: true,
    },
    image: {
      type: 'varchar',
      length: 255,
      nullable: true,
    },
    address_line1: {
      type: 'varchar',
      length: 255,
      nullable: true,
    },
    address_line2: {
      type: 'varchar',
      length: 255,
      nullable: true,
    },
    gender: {
      type: 'enum',
      enum: ['Male', 'Female', 'Other'],
    },
    dob: {
      type: 'date',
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
    appointments: {
      type: 'one-to-many',
      target: 'Appointment',
      inverseSide: 'patient',
    },
    prescriptions: {
      type: 'one-to-many',
      target: 'Prescription',
      inverseSide: 'patient',
    },
  },
})
