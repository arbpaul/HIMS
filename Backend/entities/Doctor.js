import { EntitySchema } from 'typeorm'

export const Doctor = new EntitySchema({
  name: 'Doctor',
  tableName: 'doctors',
  columns: {
    id: {
      type: 'int',
      primary: true,
      generated: true,
    },
    user_id: {
      type: 'int',
      unique: true,
    },
    degree: {
      type: 'varchar',
      length: 100,
      nullable: true,
    },
    speciality: {
      type: 'varchar',
      length: 100,
      nullable: true,
    },
    experience: {
      type: 'int',
      default: 0,
    },
    fees: {
      type: 'decimal',
      precision: 10,
      scale: 2,
      default: 0.00,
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
    about: {
      type: 'text',
      nullable: true,
    },
    available: {
      type: 'boolean',
      default: true,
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
    user: {
      type: 'one-to-one',
      target: 'User',
      joinColumn: { name: 'user_id' },
    },
    appointments: {
      type: 'one-to-many',
      target: 'Appointment',
      inverseSide: 'doctor',
    },
    prescriptions: {
      type: 'one-to-many',
      target: 'Prescription',
      inverseSide: 'doctor',
    },
  },
})
