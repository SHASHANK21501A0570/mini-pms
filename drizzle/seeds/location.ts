import type db from '../index';
import locations from './data/locations.json';
import { location } from '../schema';
import { sql } from 'drizzle-orm';

export default async function seed(db: db) {
  await db.insert(location).values(locations);
  await db.execute(
    sql`SELECT setval('locations_id_seq', (SELECT max(id) FROM locations) + 1);`
  );
}
