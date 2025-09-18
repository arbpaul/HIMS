import { EntitySchema } from 'typeorm'

export const User = new EntitySchema({
  name: 'User',
  tableName: 'users',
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
      unique: true,
    },
    password: {
      type: 'varchar',
      length: 255,
    },
    phone: {
      type: 'varchar',
      length: 15,
      nullable: true,
    },
    role: {
      type: 'enum',
      enum: ['Patient', 'Doctor', 'Admin', 'Receptionist', 'Pharmacist'],
    },
    image: {
      type: 'varchar',
      length: 255,
      nullable: true,
    },
    is_active: {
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
    // ADD THIS RELATION - This is what was missing!
    receptionist: {
      type: 'one-to-one',
      target: 'Receptionist',
      inverseSide: 'user',
      nullable: true,
    },
    doctor: {
      type: 'one-to-one',
      target: 'Doctor',
      inverseSide: 'user',
      nullable: true,
    },
    // admin: {
    //   type: 'one-to-one',
    //   target: 'Admin',
    //   inverseSide: 'user',
    //   nullable: true,
    // },
    // pharmacist: {
    //   type: 'one-to-one',
    //   target: 'Pharmacist',
    //   inverseSide: 'user',
    //   nullable: true,
    // },
  },
})
