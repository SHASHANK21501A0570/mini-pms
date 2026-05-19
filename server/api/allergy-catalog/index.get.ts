import { serverSupabaseClient } from '#supabase/server';
import type { Database } from '~/shared/types/Database';

export default defineEventHandler(async (event) => {
  const client = await serverSupabaseClient<Database>(event);

  const { data: allergies, error } = await client
    .from('allergy_catalog')
    .select('id, name, type')
    .eq('is_active', true)
    .order('type')
    .order('name');

  if (error) {
    throw createError({ statusCode: 500, statusMessage: error.message });
  }

  return { allergies: allergies || [] };
});
