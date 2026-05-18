import type db from '../index.js';
import referralSources from './data/referralSources.json';
import { referralSource } from '../schema/index.js';

export default async function seed(db: db) {
  await db.insert(referralSource).values(referralSources);
}
