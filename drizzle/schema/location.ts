import { serial, pgTable, boolean, text, integer, uuid } from 'drizzle-orm/pg-core';
import profile from './profile';

const location = pgTable('locations', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  abbreviatedName: text('abbreviated_name'),
  state: text('state'),
  address: text('address'),
  phone: text('phone'),
  fax: text('fax'),
  isActive: boolean('is_active').default(true),
  taxId: text('tax_id'),
  billingEntityNpi: text('billing_entity_npi'),
  billingEntityLicense: text('billing_entity_license'),
  timezone: text('timezone').default('America/Chicago'),
  profileId: uuid('profile_id').references(() => profile.id),
  chairs: integer('chairs').default(12),
  googleReviewUrl: text('google_review_url'),
});

export default location;
