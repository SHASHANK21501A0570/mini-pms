import { serverSupabaseClient, serverSupabaseServiceRole } from '#supabase/server';
import type { Database } from '~/shared/types/Database';

export default defineEventHandler(async (event) => {
  const client = await serverSupabaseClient<Database>(event);
  const serviceClient = serverSupabaseServiceRole(event);
  const body = await readBody(event);

  if (!body.email || !body.first_name || !body.last_name) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Email, first name, and last name are required',
    });
  }

  // Create user in Supabase Auth
  const { data: authData, error: authError } = await serviceClient.auth.admin.inviteUserByEmail(
    body.email,
    {
      data: {
        full_name: body.full_name,
      },
    }
  );

  if (authError) {
    throw createError({
      statusCode: 500,
      statusMessage: authError.message,
    });
  }

  // Create profile in database
  const { data: newProfile, error: profileError } = await client
    .from('profiles')
    .insert({
      id: authData.user.id,
      email: body.email,
      full_name: body.full_name,
      first_name: body.first_name,
      last_name: body.last_name,
      middle_initial: body.middle_initial || null,
      suffix: body.suffix || null,
      preferred_name: body.preferred_name || null,
      phone_number: body.phone_number || null,
      job_type: body.job_type || null,
      is_provider: body.is_provider || false,
      is_active: true,
    })
    .select()
    .single();

  if (profileError) {
    throw createError({
      statusCode: 500,
      statusMessage: profileError.message,
    });
  }

  // Create profile locations if provided
  if (body.locations && body.locations.length > 0) {
    const locationValues = body.locations.map((loc: number | { location_id: number }) => ({
      profile_id: authData.user.id,
      location_id: typeof loc === 'number' ? loc : loc.location_id,
    }));

    await client.from('profile_locations').insert(locationValues);
  }

  return {
    data: {
      ...newProfile,
      locations: body.locations || [],
    },
  };
});
