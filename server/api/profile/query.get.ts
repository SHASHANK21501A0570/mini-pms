import { serverSupabaseClient } from '#supabase/server';
import type { Database } from '~/shared/types/Database';

export default defineEventHandler(async (event) => {
  const client = await serverSupabaseClient<Database>(event);
  const query = getQuery(event);
  const email = query.email as string;

  if (!email) {
    return null;
  }

  const { data: profile } = await client
    .from('profiles')
    .select('id')
    .eq('email', email)
    .single();

  return profile || null;
});
