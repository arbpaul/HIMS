import { EntitySchema } from 'typeorm'

export const Inventory = new EntitySchema({
  name: 'Inventory',
  tableName: 'inventory',
  columns: {
    id: {
      type: 'int',
      primary: true,
      generated: true,
    },
    medicine_name: {
      type: 'varchar',
      length: 100,
    },
    generic_name: {
      type: 'varchar',
      length: 100,
      nullable: true,
    },
    category: {
      type: 'varchar',
      length: 50,
      nullable: true,
    },
    quantity: {
      type: 'int',
      default: 0,
    },
    unit_price: {
      type: 'decimal',
      precision: 10,
      scale: 2,
      default: 0.00,
    },
    expiry_date: {
      type: 'date',
      nullable: true,
    },
    supplier: {
      type: 'varchar',
      length: 100,
      nullable: true,
    },
    batch_number: {
      type: 'varchar',
      length: 50,
      nullable: true,
    },
    minimum_stock: {
      type: 'int',
      default: 10,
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
})
