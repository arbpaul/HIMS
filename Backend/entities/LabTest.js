import { EntitySchema } from 'typeorm'

export const LabTest = new EntitySchema({
  name: 'LabTest',
  tableName: 'lab_tests',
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
    test_name: {
      type: 'varchar',
      length: 100,
    },
    status: {
      type: 'enum',
      enum: ['Pending', 'In Progress', 'Completed'],
      default: 'Pending',
    },
    requested_at: {
      type: 'timestamp',
      default: () => 'CURRENT_TIMESTAMP',
    },
    completed_at: {
      type: 'timestamp',
      nullable: true,
    },
    results: {
      type: 'text',
      nullable: true,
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
