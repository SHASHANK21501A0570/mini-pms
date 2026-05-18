import { serverSupabaseClient } from '#supabase/server';
import type { Database } from '~/shared/types/Database';

export default defineEventHandler(async (event) => {
  const client = await serverSupabaseClient<Database>(event);
  const id = getRouterParam(event, 'id');
  const body = await readBody(event);

  if (!id) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Profile ID is required',
    });
  }

  const { data: updatedProfile, error } = await client
    .from('profiles')
    .update({
      full_name: body.full_name,
      first_name: body.first_name,
      last_name: body.last_name,
      middle_initial: body.middle_initial || null,
      suffix: body.suffix || null,
      preferred_name: body.preferred_name || null,
      phone_number: body.phone_number || null,
      job_type: body.job_type || null,
      is_provider: body.is_provider,
      is_active: body.is_active,
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Profile not found',
    });
  }

  return {
    data: updatedProfile,
  };
});
