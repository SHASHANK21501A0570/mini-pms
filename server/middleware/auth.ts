import { serverSupabaseClient, serverSupabaseUser } from '#supabase/server';
import type { Database } from '../../shared/types/Database';
import { sendRedirect } from 'h3';

const PUBLIC_API_PATHS = new Set([
  '/api/health',
  '/api/profile/query',
]);

export default defineEventHandler(async (event) => {
  const url = getRequestURL(event);
  const requestPath = url.pathname;

  // Public endpoints (no auth required)
  if (PUBLIC_API_PATHS.has(requestPath)) {
    return;
  }

  let user: Awaited<ReturnType<typeof serverSupabaseUser>> | null = null;

  try {
    user = await serverSupabaseUser(event);
  } catch {
    if (requestPath.includes('/api/')) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Unauthorized',
        message: 'Unauthorized',
      });
    }
  }

  // If authenticated, ensure the profile is still active.
  if (user) {
    const client = await serverSupabaseClient<Database>(event);
    const { data, error } = await client
      .from('profiles')
      .select('is_active')
      .eq('id', user.id)
      .maybeSingle();

    if (error) {
      console.error('[auth middleware] Failed to check profile active status:', error.message);
      throw createError({
        statusCode: 401,
        statusMessage: 'Unauthorized',
        message: 'Unauthorized',
      });
    }

    if (data?.is_active === false) {
      try {
        await client.auth.signOut();
      } catch (signOutError) {
        console.error('[auth middleware] Failed to sign out deactivated user:', signOutError);
      }

      if (requestPath.includes('/api/')) {
        throw createError({
          statusCode: 403,
          statusMessage: 'Forbidden',
          message: 'User access has been deactivated',
        });
      }

      if (requestPath !== '/login') {
        return sendRedirect(event, '/login?reason=deactivated', 302);
      }

      return;
    }
  }
});
