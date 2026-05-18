import { serverSupabaseClient } from '#supabase/server';
import type { Database } from '~/shared/types/Database';

export default defineEventHandler(async (event) => {
  const client = await serverSupabaseClient<Database>(event);
  const query = getQuery(event);
  const locationId = Number(query.locationId);

  if (!locationId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Location ID is required',
    });
  }

  const { data: members, error } = await client
    .from('profile_locations')
    .select(`
      profiles (
        id,
        full_name,
        email,
        job_type,
        avatar_url,
        is_active,
        is_provider
      )
    `)
    .eq('location_id', locationId);

  if (error) {
    throw createError({
      statusCode: 500,
      statusMessage: error.message,
    });
  }

  return (members || []).map((m) => ({
    id: m.profiles?.id,
    name: m.profiles?.full_name,
    email: m.profiles?.email,
    jobType: m.profiles?.job_type,
    avatarUrl: m.profiles?.avatar_url,
    isActive: m.profiles?.is_active,
    isProvider: m.profiles?.is_provider,
  }));
});
