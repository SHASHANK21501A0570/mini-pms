import {
  pgTable,
  boolean,
  uuid,
  timestamp,
  date,
  text,
} from 'drizzle-orm/pg-core';

const profile = pgTable('profiles', {
  id: uuid().primaryKey().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }),
  username: text('username'),
  email: text('email'),
  fullName: text('full_name'),
  avatarUrl: text('avatar_url'),
  firstName: text('first_name'),
  lastName: text('last_name'),
  middleInitial: text('middle_initial'),
  suffix: text('suffix'),
  preferredName: text('preferred_name'),
  phoneNumber: text('phone_number'),
  jobType: text('job_type'),
  isProvider: boolean('is_provider'),
  isActive: boolean('is_active'),
  licenseNumber: text('license_number'),
  deaNumber: text('dea_number'),
  specialtyTaxonomy: text('specialty_taxonomy'),
  separationReason: text('separation_reason'),
  separationDate: date('separation_date', { mode: 'string' }),
  separationNotes: text('separation_notes'),
  separatedAt: timestamp('separated_at', { withTimezone: true, mode: 'string' }),
  separatedBy: uuid('separated_by'),
});

export default profile;
