import { serverSupabaseClient } from '#supabase/server';
import type { Database } from '~/shared/types/Database';

export default defineEventHandler(async (event) => {
  const client = await serverSupabaseClient<Database>(event);
  const query = getQuery(event);
  const search = query.search as string;
  const page = Number(query.page) || 1;
  const limit = 20;
  const offset = (page - 1) * limit;

  if (!search || search.length < 2) {
    return {
      patients: [],
      total: 0,
    };
  }

  const { data: patients, error, count } = await client
    .from('patients')
    .select('id, full_name, first_name, last_name, date_of_birth, emails, phone_numbers', { count: 'exact' })
    .eq('is_active', true)
    .or(`first_name.ilike.%${search}%,last_name.ilike.%${search}%,full_name.ilike.%${search}%`)
    .range(offset, offset + limit - 1);

  if (error) {
    throw createError({
      statusCode: 500,
      statusMessage: error.message,
    });
  }

  const transformedPatients = (patients || []).map((p) => ({
    id: p.id,
    full_name: p.full_name,
    date_of_birth: p.date_of_birth,
    email: p.emails?.[0]?.email_address || null,
    phone_number: p.phone_numbers?.[0]?.phone_number || null,
  }));

  return {
    patients: transformedPatients,
    total: count || 0,
  };
});
