import { serverSupabaseClient } from '#supabase/server';
import type { Database } from '~/shared/types/Database';

export default defineEventHandler(async (event) => {
  const client = await serverSupabaseClient<Database>(event);
  const allergyId = getRouterParam(event, 'allergyId');

  if (!allergyId) {
    throw createError({ statusCode: 400, statusMessage: 'Allergy ID is required' });
  }

  const { error } = await client
    .from('patient_allergies')
    .delete()
    .eq('id', allergyId);

  if (error) {
    throw createError({ statusCode: 500, statusMessage: error.message });
  }

  return { success: true };
});
