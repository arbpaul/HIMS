import { EntitySchema } from 'typeorm'

export const Receptionist = new EntitySchema({
  name: 'Receptionist',
  tableName: 'receptionists',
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
    // Only include columns that actually exist in your database
    department: {
      type: 'varchar',
      length: 100,
      nullable: true,
    },
    shift: {
      type: 'varchar',
      length: 50,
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
    user: {
      type: 'one-to-one',
      target: 'User',
      joinColumn: { name: 'user_id' },
      inverseSide: 'receptionist',
    },
  },
  indices: [
    {
      name: 'idx_user_id',
      columns: ['user_id'],
    },
  ],
})
