import { EntitySchema } from 'typeorm'

export const PaymentTransaction = new EntitySchema({
  name: 'PaymentTransaction',
  tableName: 'payment_transactions',
  columns: {
    id: {
      type: 'int',
      primary: true,
      generated: true,
    },
    billing_id: {
      type: 'int',
    },
    transaction_id: {
      type: 'varchar',
      length: 100,
      unique: true,
    },
    amount: {
      type: 'decimal',
      precision: 10,
      scale: 2,
    },
    payment_method: {
      type: 'enum',
      enum: ['Cash', 'Card', 'UPI', 'Net Banking', 'Cheque', 'Insurance'],
    },
    status: {
      type: 'enum',
      enum: ['Success', 'Failed', 'Pending', 'Cancelled', 'Refunded'],
      default: 'Pending',
    },
    reference_number: {
      type: 'varchar',
      length: 100,
      nullable: true,
    },
    gateway_response: {
      type: 'text',
      nullable: true,
    },
    card_last_four: {
      type: 'varchar',
      length: 4,
      nullable: true,
    },
    processed_by: {
      type: 'varchar',
      length: 100,
      nullable: true,
    },
    processed_at: {
      type: 'datetime',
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
      name: 'idx_transaction_id',
      columns: ['transaction_id'],
    },
    {
      name: 'idx_status',
      columns: ['status'],
    },
    {
      name: 'idx_payment_method',
      columns: ['payment_method'],
    },
    {
      name: 'idx_created_at',
      columns: ['created_at'],
    },
  ],
})
