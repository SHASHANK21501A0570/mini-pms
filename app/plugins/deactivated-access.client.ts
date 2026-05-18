import { isDeactivatedAccessError } from '~/utils/isDeactivatedAccessError';

export default defineNuxtPlugin(() => {
  const supabase = useSupabaseClient();

  let isHandlingDeactivatedAccess = false;

  async function handleDeactivatedAccess(): Promise<void> {
    if (isHandlingDeactivatedAccess) return;
    isHandlingDeactivatedAccess = true;

    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error('[deactivated-access] Failed to sign out:', error);
    }

    const route = useRoute();
    if (route.path !== '/login') {
      await navigateTo({ path: '/login', query: { reason: 'deactivated' } }, { replace: true });
    }
  }

  const baseFetch = (globalThis as unknown as { $fetch?: unknown }).$fetch as
    | undefined
    | { create?: (opts: unknown) => unknown };

  if (!baseFetch || typeof baseFetch.create !== 'function') return;

  (globalThis as unknown as { $fetch: unknown }).$fetch = baseFetch.create({
    onResponseError(context: { response?: { status?: number; _data?: unknown } }) {
      const status = context.response?.status;
      const body = context.response?._data;
      if (isDeactivatedAccessError(status, body)) {
        void handleDeactivatedAccess();
      }
    },
  });
});
