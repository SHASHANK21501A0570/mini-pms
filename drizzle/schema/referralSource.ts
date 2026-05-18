import { pgTable, serial, varchar, boolean } from 'drizzle-orm/pg-core';

const referralSource = pgTable('referral_source', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  isActive: boolean('is_active').default(true),
});

export default referralSource;
