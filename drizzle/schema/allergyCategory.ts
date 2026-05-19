import { pgTable, serial, varchar, text, boolean } from 'drizzle-orm/pg-core';

const allergyCategory = pgTable('allergy_catalog', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  type: text('type').notNull(), // medication | food | environmental | other
  isActive: boolean('is_active').default(true),
});

export default allergyCategory;
