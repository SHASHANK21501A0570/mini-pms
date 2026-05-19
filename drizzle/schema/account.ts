import { pgTable, integer, text, uuid } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import location from './location';

const account = pgTable('accounts', {
  id: uuid('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  status: text('status').notNull(),
  responsiblePartyId: uuid('responsible_party_id'),
  responsiblePartyFullName: text('responsible_party_full_name'),
  primaryLocationId: integer('primary_location_id').references(() => location.id),
});

export default account;

