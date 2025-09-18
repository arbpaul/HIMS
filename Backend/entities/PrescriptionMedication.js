import { EntitySchema } from 'typeorm'

export const PrescriptionMedication = new EntitySchema({
  name: 'PrescriptionMedication',
  tableName: 'prescription_medications',
  columns: {
    id: {
      type: 'int',
      primary: true,
      generated: true,
    },
    prescription_id: {
      type: 'int',
    },
    medication_name: {
      type: 'varchar',
      length: 100,
    },
    dosage: {
      type: 'varchar',
      length: 50,
      nullable: true,
    },
    frequency: {
      type: 'varchar',
      length: 50,
      nullable: true,
    },
    duration: {
      type: 'varchar',
      length: 50,
      nullable: true,
    },
    instructions: {
      type: 'text',
      nullable: true,
    },
  },
  relations: {
    prescription: {
      type: 'many-to-one',
      target: 'Prescription',
      joinColumn: { name: 'prescription_id' },
    },
  },
})
