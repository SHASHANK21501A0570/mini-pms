import type db from '../index.js';
import allergyCatalogData from './data/allergyCatalog.json';
import { allergyCategory } from '../schema/index.js';

export default async function seed(db: db) {
  await db.insert(allergyCategory).values(allergyCatalogData);
}
