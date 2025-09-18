import { EntitySchema } from 'typeorm'

export const InvoiceItem = new EntitySchema({
  name: 'InvoiceItem',
  tableName: 'invoice_items',
  columns: {
    id: {
      type: 'int',
      primary: true,
      generated: true,
    },
    invoice_id: {
      type: 'int',
    },
    item_type: {
      type: 'enum',
      enum: ['Consultation', 'Medicine', 'Lab Test', 'Other'],
    },
    item_name: {
      type: 'varchar',
      length: 100,
    },
    quantity: {
      type: 'int',
      default: 1,
    },
    unit_price: {
      type: 'decimal',
      precision: 10,
      scale: 2,
    },
    total_price: {
      type: 'decimal',
      precision: 10,
      scale: 2,
    },
  },
  relations: {
    invoice: {
      type: 'many-to-one',
      target: 'Invoice',
      joinColumn: { name: 'invoice_id' },
    },
  },
})
