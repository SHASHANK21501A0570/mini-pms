import { pgTable, timestamp, primaryKey, serial, uuid, integer, varchar } from 'drizzle-orm/pg-core';
import profile from './profile';
import location from './location';

const profileLocation = pgTable(
  'profile_locations',
  {
    profile_id: uuid('profile_id')
      .notNull()
      .references(() => profile.id, { onDelete: 'cascade' }),
    location_id: serial('location_id')
      .notNull()
      .references(() => location.id, { onDelete: 'cascade' }),
    display_order: integer('display_order').default(0),
    security_roles: varchar('security_roles', { length: 128 }).array(),
    created_at: timestamp('created_at').defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.profile_id, table.location_id] })]
);

export default profileLocation;
