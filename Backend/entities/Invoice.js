import { EntitySchema } from 'typeorm'

export const Invoice = new EntitySchema({
  name: 'Invoice',
  tableName: 'invoices',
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
      nullable: true,
    },
    appointment_id: {
      type: 'int',
      nullable: true,
    },
    invoice_number: {
      type: 'varchar',
      length: 50,
      unique: true,
    },
    total_amount: {
      type: 'decimal',
      precision: 10,
      scale: 2,
      default: 0.00,
    },
    paid_amount: {
      type: 'decimal',
      precision: 10,
      scale: 2,
      default: 0.00,
    },
    status: {
      type: 'enum',
      enum: ['Pending', 'Paid', 'Cancelled'],
      default: 'Pending',
    },
    invoice_date: {
      type: 'date',
    },
    due_date: {
      type: 'date',
      nullable: true,
    },
    payment_method: {
      type: 'varchar',
      length: 50,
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
    doctor: {
      type: 'many-to-one',
      target: 'Doctor',
      joinColumn: { name: 'doctor_id' },
    },
    appointment: {
      type: 'many-to-one',
      target: 'Appointment',
      joinColumn: { name: 'appointment_id' },
    },
    items: {
      type: 'one-to-many',
      target: 'InvoiceItem',
      inverseSide: 'invoice',
    },
  },
})
