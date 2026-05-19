import { serverSupabaseClient } from '#supabase/server';
import type { Database } from '~/shared/types/Database';

export default defineEventHandler(async (event) => {
  const client = await serverSupabaseClient<Database>(event);
  const patientId = getRouterParam(event, 'id');

  if (!patientId) {
    throw createError({ statusCode: 400, statusMessage: 'Patient ID is required' });
  }

  const body = await readBody(event);

  if (!body.name?.trim()) {
    throw createError({ statusCode: 400, statusMessage: 'Allergy name is required' });
  }

  const { data: allergy, error } = await client
    .from('patient_allergies')
    .insert({
      patient_id: patientId,
      name: body.name.trim(),
      type: body.type || null,
      severity: body.severity || null,
      reaction: body.reaction?.trim() || null,
      notes: body.notes?.trim() || null,
      onset_date: body.onsetDate || null,
      status: 'active',
    })
    .select()
    .single();

  if (error) {
    throw createError({ statusCode: 500, statusMessage: error.message });
  }

  return { allergy };
});
