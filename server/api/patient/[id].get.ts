import { serverSupabaseClient } from '#supabase/server';
import type { Database } from '~/shared/types/Database';

export default defineEventHandler(async (event) => {
  const client = await serverSupabaseClient<Database>(event);
  const id = getRouterParam(event, 'id');

  if (!id) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Patient ID is required',
    });
  }

  const { data: patient, error } = await client
    .from('patients')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Patient not found',
    });
  }

  return {
    id: patient.id,
    first_name: patient.first_name,
    last_name: patient.last_name,
    full_name: patient.full_name,
    date_of_birth: patient.date_of_birth,
    email: patient.emails?.[0]?.email_address || null,
    phone_number: patient.phone_numbers?.[0]?.phone_number || null,
    address_line_1: patient.street_address,
    address_line_2: patient.address2,
    city: patient.city,
    state: patient.state,
    zip: patient.zip,
  };
});
