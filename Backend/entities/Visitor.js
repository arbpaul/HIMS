import { EntitySchema } from 'typeorm'

export const Visitor = new EntitySchema({
  name: 'Visitor',
  tableName: 'visitors',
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
    phone: {
      type: 'varchar',
      length: 15,
    },
    email: {
      type: 'varchar',
      length: 100,
      nullable: true,
    },
    purpose: {
      type: 'varchar',
      length: 255,
    },
    patient_name: {
      type: 'varchar',
      length: 100,
      nullable: true,
    },
    patient_id: {
      type: 'int',
      nullable: true,
    },
    relationship: {
      type: 'varchar',
      length: 50,
      nullable: true,
    },
    visitor_type: {
      type: 'enum',
      enum: ['Patient Relative', 'Business', 'Official', 'Vendor', 'Other'],
      default: 'Patient Relative',
    },
    check_in_time: {
      type: 'datetime',
    },
    check_out_time: {
      type: 'datetime',
      nullable: true,
    },
    receptionist_id: {
      type: 'int',
      nullable: true,
    },
    notes: {
      type: 'text',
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
    receptionist: {
      type: 'many-to-one',
      target: 'Receptionist',
      joinColumn: { name: 'receptionist_id' },
    },
  },
})
