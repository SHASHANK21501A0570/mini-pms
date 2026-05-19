import type { Table } from 'drizzle-orm';
import { getTableName, sql } from 'drizzle-orm';
import env from './env';
import { db, connection } from './index';
import * as schema from './schema/index';
import * as seeds from './seeds/index';

if (!env.DB_SEEDING) {
  throw new Error('You must set DB_SEEDING to "true" when running seeds');
}

async function resetTable(db: db, table: Table) {
  return db.execute(sql.raw(`TRUNCATE TABLE ${getTableName(table)} RESTART IDENTITY CASCADE`));
}

console.time('seed');

// Reset tables in correct order (respecting foreign key constraints)
for (const table of [
  schema.patientAllergy,
  schema.patient,
  schema.account,
  schema.profile,
  schema.profileLocation,
  schema.location,
  schema.referralSource,
  schema.allergyCategory,
  schema.state,
]) {
  await resetTable(db, table);
}

console.log('Tables truncated, starting seed...');

// Run seeds in order
await seeds.state(db);
console.log('  States seeded');

await seeds.referralSource(db);
console.log('  Referral sources seeded');

await seeds.allergyCategory(db);
console.log('  Allergy catalog seeded');

await seeds.location(db);
console.log('  Locations seeded');

await seeds.authProfiles(db);
console.log('  Auth profiles seeded');

await seeds.patient(db);
console.log('  Patients and accounts seeded');

await connection.end();

console.timeEnd('seed');
console.log('Seed completed successfully!');
