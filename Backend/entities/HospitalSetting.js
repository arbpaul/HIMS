import { EntitySchema } from 'typeorm'

export const HospitalSettings = new EntitySchema({
  name: 'HospitalSettings',
  tableName: 'hospital_settings',
  columns: {
    id: {
      type: 'int',
      primary: true,
      generated: true,
    },
    hospital_name: {
      type: 'varchar',
      length: 200,
    },
    contact_email: {
      type: 'varchar',
      length: 100,
      nullable: true,
    },
    contact_phone: {
      type: 'varchar',
      length: 20,
      nullable: true,
    },
    address: {
      type: 'text',
      nullable: true,
    },
    working_hours_start: {
      type: 'time',
      default: '08:00:00',
    },
    working_hours_end: {
      type: 'time',
      default: '20:00:00',
    },
    appointment_duration: {
      type: 'int',
      default: 30,
    },
    max_advance_booking: {
      type: 'int',
      default: 30,
    },
    currency: {
      type: 'varchar',
      length: 10,
      default: 'USD',
    },
    updated_at: {
      type: 'timestamp',
      default: () => 'CURRENT_TIMESTAMP',
      onUpdate: 'CURRENT_TIMESTAMP',
    },
  },
})
