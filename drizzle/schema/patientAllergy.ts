import { pgTable, uuid, timestamp, text, date } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import patient from './patient';

const patientAllergy = pgTable('patient_allergies', {
  id: uuid('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  patientId: uuid('patient_id')
    .notNull()
    .references(() => patient.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  type: text('type'), // medication | food | environmental | other
  severity: text('severity'), // mild | moderate | severe
  reaction: text('reaction'),
  notes: text('notes'),
  status: text('status').default('active'), // active | inactive | resolved
  onsetDate: date('onset_date'),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).default(sql`now()`),
});

export default patientAllergy;
