import { EntitySchema } from 'typeorm'

export const BillingItem = new EntitySchema({
  name: 'BillingItem',
  tableName: 'billing_items',
  columns: {
    id: {
      type: 'int',
      primary: true,
      generated: true,
    },
    billing_id: {
      type: 'int',
    },
    item_name: {
      type: 'varchar',
      length: 255,
    },
    item_code: {
      type: 'varchar',
      length: 50,
      nullable: true,
    },
    item_type: {
      type: 'enum',
      enum: ['Consultation', 'Lab', 'Medicine', 'Room', 'Equipment', 'Procedure', 'Other'],
    },
    category: {
      type: 'varchar',
      length: 100,
      nullable: true,
    },
    description: {
      type: 'text',
      nullable: true,
    },
    unit_price: {
      type: 'decimal',
      precision: 10,
      scale: 2,
    },
    quantity: {
      type: 'int',
      default: 1,
    },
    total_price: {
      type: 'decimal',
      precision: 10,
      scale: 2,
    },
    discount_applied: {
      type: 'decimal',
      precision: 5,
      scale: 2,
      default: 0.00,
    },
    tax_applicable: {
      type: 'boolean',
      default: true,
    },
    created_at: {
      type: 'timestamp',
      default: () => 'CURRENT_TIMESTAMP',
    },
  },
  relations: {
    billing: {
      type: 'many-to-one',
      target: 'Billing',
      joinColumn: { name: 'billing_id' },
    },
  },
  indices: [
    {
      name: 'idx_billing_id',
      columns: ['billing_id'],
    },
    {
      name: 'idx_item_type',
      columns: ['item_type'],
    },
    {
      name: 'idx_item_code',
      columns: ['item_code'],
    },
  ],
})
