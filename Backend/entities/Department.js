import { EntitySchema } from 'typeorm'

export const Department = new EntitySchema({
  name: 'Department',
  tableName: 'departments',
  columns: {
    id: {
      type: 'int',
      primary: true,
      generated: true,
    },
    name: {
      type: 'varchar',
      length: 100,
      unique: true,
    },
    description: {
      type: 'text',
      nullable: true,
    },
    head_doctor_id: {
      type: 'int',
      nullable: true,
    },
    capacity: {
      type: 'int',
      default: 0,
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
    headDoctor: {
      type: 'many-to-one',
      target: 'Doctor',
      joinColumn: { name: 'head_doctor_id' },
    },
  },
})
