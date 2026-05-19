import { serverSupabaseClient } from '#supabase/server';
import type { Database } from '~/shared/types/Database';

export default defineEventHandler(async (event) => {
  const client = await serverSupabaseClient<Database>(event);
  const patientId = getRouterParam(event, 'id');

  if (!patientId) {
    throw createError({ statusCode: 400, statusMessage: 'Patient ID is required' });
  }

  const { data: allergies, error } = await client
    .from('patient_allergies')
    .select('id, name, type, severity, reaction, notes, status, onset_date, created_at')
    .eq('patient_id', patientId)
    .eq('status', 'active')
    .order('created_at', { ascending: false });

  if (error) {
    throw createError({ statusCode: 500, statusMessage: error.message });
  }

  return { allergies: allergies || [] };
});
