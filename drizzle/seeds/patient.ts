import { sql } from 'drizzle-orm';
import type db from '../index.js';
import { patient, state, account, location } from '../schema';
import { seed as drizzleSeed } from 'drizzle-seed';

export default async function seed(db: db) {
  const stateIds = (await db.select({ id: state.id }).from(state)).map((s) => s.id);

  // Create accounts first
  await drizzleSeed(db, { account }, { seed: 5050 }).refine((seeder) => ({
    account: {
      count: 15,
      columns: {
        status: seeder.valuesFromArray({ values: ['active'] }),
        responsiblePartyId: seeder.valuesFromArray({ values: [undefined] }),
        responsiblePartyFullName: seeder.valuesFromArray({ values: [undefined] }),
        primaryLocationId: seeder.valuesFromArray({ values: [undefined] }),
      },
    },
  }));

  const accountIds = (await db.select({ id: account.id }).from(account)).map((a) => a.id);
  const locationIds = (await db.select({ id: location.id }).from(location)).map((l) => l.id);

  // Create patients
  await drizzleSeed(db, { patient }, { seed: 5050 }).refine((seeder) => ({
    patient: {
      count: 40,
      columns: {
        middleInitial: seeder.valuesFromArray({
          values: 'A,B,C,D,E,F,G,H,I,J,K,L,M,N,O,P,Q,R,S,T,U,V,W,X,Y,Z'.split(','),
        }),
        firstName: seeder.firstName(),
        lastName: seeder.lastName(),
        suffix: seeder.valuesFromArray({
          values: 'Jr,Sr,III, '.split(',').map((suffix) => ({ weight: 0.25, values: [suffix] })),
        }),
        stateId: seeder.valuesFromArray({ values: stateIds }),
        dateOfBirth: seeder.date({ minDate: '1980-01-01', maxDate: '2010-12-31' }),
        accountId: seeder.valuesFromArray({ values: accountIds }),
        primaryLocationId: seeder.valuesFromArray({ values: locationIds }),
        phoneNumbers: seeder.json(),
        emails: seeder.json(),
        gender: seeder.valuesFromArray({
          values: [
            { weight: 0.5, values: ['male'] },
            { weight: 0.5, values: ['female'] },
          ],
        }),
        isResponsibleParty: seeder.valuesFromArray({
          values: [
            { weight: 0.3, values: [true] },
            { weight: 0.7, values: [false] },
          ],
        }),
        isActive: seeder.valuesFromArray({
          values: [
            { weight: 0.95, values: [true] },
            { weight: 0.05, values: [false] },
          ],
        }),
        streetAddress: seeder.streetAddress(),
        address2: seeder.valuesFromArray({ values: [undefined] }),
        city: seeder.city(),
        state: seeder.state(),
        zip: seeder.postcode(),
        optOutPhone: seeder.valuesFromArray({ values: [true, false] }),
        walkInOnly: seeder.valuesFromArray({ values: [false] }),
        walkInAppointmentsCompleted: seeder.valuesFromArray({ values: [0] }),
      },
    },
  }));

  // Update phone numbers and emails with proper format
  const patients = await db.query.patient.findMany();

  const phoneUpdateChunks = [];
  phoneUpdateChunks.push(sql`UPDATE patients SET phone_numbers = CASE`);

  const dummyPhone = [
    {
      phone_number: '1234567890',
      primary_phone: true,
      phone_reminders: true,
      text_reminders: true,
    },
  ];

  for (const p of patients) {
    phoneUpdateChunks.push(sql`WHEN id = ${p.id} THEN ${JSON.stringify(dummyPhone)}::json`);
  }
  phoneUpdateChunks.push(sql`END`);
  await db.execute(sql.join(phoneUpdateChunks, sql`\n`));

  const emailUpdateChunks = [];
  emailUpdateChunks.push(sql`UPDATE patients SET emails = CASE`);

  for (const p of patients) {
    const email = [
      {
        email_address: `${p.firstName?.toLowerCase()}_${p.lastName?.toLowerCase()}@example.com`,
        primary_email: true,
      },
    ];
    emailUpdateChunks.push(sql`WHEN id = ${p.id} THEN ${JSON.stringify(email)}::json`);
  }
  emailUpdateChunks.push(sql`END`);
  await db.execute(sql.join(emailUpdateChunks, sql`\n`));

  // Update accounts with responsible party info
  const patientsByAccount: Record<string, typeof patients> = {};
  for (const p of patients) {
    if (p.accountId) {
      if (!patientsByAccount[p.accountId]) {
        patientsByAccount[p.accountId] = [];
      }
      patientsByAccount[p.accountId].push(p);
    }
  }

  const accountUpdateChunks = [];
  accountUpdateChunks.push(sql`UPDATE accounts SET responsible_party_id = CASE`);

  for (const [accId, pats] of Object.entries(patientsByAccount)) {
    if (pats[0]) {
      accountUpdateChunks.push(sql`WHEN id = ${accId} THEN ${pats[0].id}::uuid`);
    }
  }
  accountUpdateChunks.push(sql`END, responsible_party_full_name = CASE`);

  for (const [accId, pats] of Object.entries(patientsByAccount)) {
    if (pats[0]) {
      accountUpdateChunks.push(sql`WHEN id = ${accId} THEN ${pats[0].fullName}`);
    }
  }
  accountUpdateChunks.push(sql`END`);
  await db.execute(sql.join(accountUpdateChunks, sql`\n`));
}
