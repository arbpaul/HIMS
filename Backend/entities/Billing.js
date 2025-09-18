import { EntitySchema } from 'typeorm'

export const Billing = new EntitySchema({
  name: 'Billing',
  tableName: 'billing',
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
    receptionist_id: {
      type: 'int',
      nullable: true,
    },
    bill_number: {
      type: 'varchar',
      length: 50,
      unique: true,
    },
    // Service Charges
    consultation_fee: {
      type: 'decimal',
      precision: 10,
      scale: 2,
      default: 0.00,
    },
    lab_charges: {
      type: 'decimal',
      precision: 10,
      scale: 2,
      default: 0.00,
    },
    medicine_charges: {
      type: 'decimal',
      precision: 10,
      scale: 2,
      default: 0.00,
    },
    
    room_charges: {
      type: 'decimal',
      precision: 10,
      scale: 2,
      default: 0.00,
    },
    other_charges: {
      type: 'decimal',
      precision: 10,
      scale: 2,
      default: 0.00,
    },
    additional_services: {
      type: 'text',
      nullable: true,
    },
    // Calculation Fields
    subtotal: {
      type: 'decimal',
      precision: 10,
      scale: 2,
    },
    discount_percentage: {
      type: 'decimal',
      precision: 5,
      scale: 2,
      default: 0.00,
    },
    discount_amount: {
      type: 'decimal',
      precision: 10,
      scale: 2,
      default: 0.00,
    },
    tax_percentage: {
      type: 'decimal',
      precision: 5,
      scale: 2,
      default: 18.00,
    },
    tax_amount: {
      type: 'decimal',
      precision: 10,
      scale: 2,
      default: 0.00,
    },
    total_amount: {
      type: 'decimal',
      precision: 10,
      scale: 2,
    },
    // Payment Information
    payment_status: {
      type: 'enum',
      enum: ['Pending', 'Partial', 'Paid', 'Cancelled', 'Refunded'],
      default: 'Pending',
    },
    payment_method: {
      type: 'enum',
      enum: ['Cash', 'Card', 'UPI', 'Net Banking', 'Cheque', 'Insurance'],
      nullable: true,
    },
    paid_amount: {
      type: 'decimal',
      precision: 10,
      scale: 2,
      default: 0.00,
    },
    balance_amount: {
      type: 'decimal',
      precision: 10,
      scale: 2,
      default: 0.00,
    },
    payment_reference: {
      type: 'varchar',
      length: 100,
      nullable: true,
    },
    payment_date: {
      type: 'datetime',
      nullable: true,
    },
    // Insurance Information
    insurance_company: {
      type: 'varchar',
      length: 100,
      nullable: true,
    },
    insurance_policy_number: {
      type: 'varchar',
      length: 50,
      nullable: true,
    },
    insurance_coverage: {
      type: 'decimal',
      precision: 10,
      scale: 2,
      default: 0.00,
    },
    insurance_claim_amount: {
      type: 'decimal',
      precision: 10,
      scale: 2,
      default: 0.00,
    },
    // Additional Information
    generated_by: {
      type: 'varchar',
      length: 100,
      nullable: true,
    },
    notes: {
      type: 'text',
      nullable: true,
    },
    issue_date: {
      type: 'date',
      nullable: true,
    },
    due_date: {
      type: 'date',
      nullable: true,
    },
    // Timestamps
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
    receptionist: {
      type: 'many-to-one',
      target: 'Receptionist',
      joinColumn: { name: 'receptionist_id' },
    },
    billing_items: {
      type: 'one-to-many',
      target: 'BillingItem',
      inverseSide: 'billing',
    },
    payment_transactions: {
      type: 'one-to-many',
      target: 'PaymentTransaction',
      inverseSide: 'billing',
    },
  },
  indices: [
    {
      name: 'idx_patient_id',
      columns: ['patient_id'],
    },
    {
      name: 'idx_doctor_id',
      columns: ['doctor_id'],
    },
    {
      name: 'idx_appointment_id',
      columns: ['appointment_id'],
    },
    {
      name: 'idx_receptionist_id',
      columns: ['receptionist_id'],
    },
    {
      name: 'idx_bill_number',
      columns: ['bill_number'],
    },
    {
      name: 'idx_payment_status',
      columns: ['payment_status'],
    },
    {
      name: 'idx_issue_date',
      columns: ['issue_date'],
    },
    {
      name: 'idx_created_at',
      columns: ['created_at'],
    },
  ],
})
