import { serverSupabaseClient } from '#supabase/server';
import type { Database } from '~/shared/types/Database';

export default defineEventHandler(async (event) => {
  const client = await serverSupabaseClient<Database>(event);
  const id = getRouterParam(event, 'id');

  if (!id) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Profile ID is required',
    });
  }

  const { data: profile, error } = await client
    .from('profiles')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Profile not found',
    });
  }

  // Get profile locations
  const { data: profileLocations } = await client
    .from('profile_locations')
    .select(`
      location_id,
      security_roles,
      locations (
        name
      )
    `)
    .eq('profile_id', id);

  return {
    id: profile.id,
    email: profile.email,
    full_name: profile.full_name,
    first_name: profile.first_name,
    last_name: profile.last_name,
    middle_initial: profile.middle_initial,
    suffix: profile.suffix,
    preferred_name: profile.preferred_name,
    phone_number: profile.phone_number,
    job_type: profile.job_type,
    is_provider: profile.is_provider,
    is_active: profile.is_active,
    locations: (profileLocations || []).map((pl) => ({
      location_id: pl.location_id,
      security_roles: pl.security_roles,
      name: pl.locations?.name,
    })),
  };
});
