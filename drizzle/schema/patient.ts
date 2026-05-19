import { boolean, pgTable, uuid, timestamp, integer, date, text, json } from 'drizzle-orm/pg-core';
import type { SQL } from 'drizzle-orm';
import { sql } from 'drizzle-orm';
import account from './account';
import location from './location';

const patient = pgTable('patients', {
  id: uuid('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).default(sql`now()`),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).default(sql`now()`),

  firstName: text('first_name'),
  middleInitial: text('middle_initial'),
  lastName: text('last_name'),
  suffix: text('suffix'),
  preferredName: text('preferred_name'),

  fullName: text('full_name').generatedAlwaysAs(
    (): SQL => sql`last_name || ', ' || first_name || ' ' || middle_initial`
  ),

  dateOfBirth: date('date_of_birth'),
  gender: text('gender'),

  isActive: boolean('is_active').default(true),
  isPatient: boolean('is_patient').default(true),
  isResponsibleParty: boolean('is_responsible_party').default(false),
  accountId: uuid('account_id').references(() => account.id, { onDelete: 'set null' }),

  optOutAll: boolean('opt_out_all').default(false),
  useAccountAddress: text('use_account_address'),
  streetAddress: text('street_address'),
  address2: text('address2'),
  city: text('city'),
  state: text('state'),
  zip: text('zip'),

  phoneNumbers: json('phone_numbers').$type<
    {
      phone_number: string;
      primary_phone: boolean;
      phone_reminders: boolean;
      text_reminders: boolean;
      call_reminders: boolean;
    }[]
  >(),

  emails: json('emails').$type<
    {
      email_address: string;
      
      primary_email: boolean;
    }[]
  >(),
  primaryLocationId: integer('primary_location_id').references(() => location.id),
  referralCategories: text('referral_categories'),
  notes: text('notes'),
  ssn: text('ssn'),
  walkInOnly: boolean('walk_in_only').notNull().default(false),
  walkInAppointmentsCompleted: integer('walk_in_appointments_completed').notNull().default(0),
  walkInPolicyStartDate: timestamp('walk_in_policy_start_date', { withTimezone: true }),
  walkInPolicyEndDate: timestamp('walk_in_policy_end_date', { withTimezone: true }),
});

export default patient;
