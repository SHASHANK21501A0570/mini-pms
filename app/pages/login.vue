<script setup lang="ts">
import { computed, ref } from 'vue';

import type { FormError } from '@nuxt/ui';

const toast = useToast();

definePageMeta({
  layout: 'default',
  colorMode: 'light',
});

const client = useSupabaseClient();

const route = useRoute();
const showDeactivatedBanner = computed(() => route.query.reason === 'deactivated');

const loading = ref(false);
const error = ref('');

if (route.hash) {
  const hash = route.hash.startsWith('#') ? route.hash.slice(1) : route.hash;
  const params = new URLSearchParams(hash);
  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token');

  if (!accessToken || !refreshToken) {
    error.value = 'Failed to set session. Please try again.';
  } else {
    const { error: sessionError } = await client.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });

    if (sessionError) {
      console.error('Error setting session:', sessionError);
      error.value = 'Failed to set session. Please try again.';
    } else {
      navigateTo('/setup-password');
    }
  }
}

interface SignInPayload {
  data: {
    email: string;
    password: string;
  };
}

async function signInWithEmail(payload: SignInPayload) {
  try {
    const { error: signInError } = await client.auth.signInWithPassword(payload.data);

    if (signInError) {
      error.value = signInError.message;

      if (signInError.message.includes('User is banned')) {
        toast.add({
          title: 'Sign in failed',
          description: 'User access has been deactivated',
          color: 'error',
        });
        return;
      } else {
        toast.add({
          title: 'Sign in failed',
          description: signInError.message,
          color: 'error',
        });
        return;
      }
    }

    navigateTo('/');
  } catch (e) {
    error.value = 'An unexpected error occurred. Please try again.';
    toast.add({
      title: 'Error',
      description: 'An unexpected error occurred. Please try again.',
      color: 'error',
    });
    console.error('Error signing in:', e);
  } finally {
    loading.value = false;
  }
}

const credentials = ref([
  {
    name: 'email',
    type: 'text' as const,
    label: 'Email Address',
  },
  {
    name: 'password',
    type: 'password' as const,
    label: 'Password',
  },
]);

interface LoginCredentials {
  email?: string;
  password?: string;
}

const validate = (credentials: LoginCredentials): FormError[] => {
  const errors: FormError[] = [];
  if (!credentials.email?.trim()) {
    errors.push({ name: 'email', message: 'Email is required' });
  }
  if (!credentials.password) {
    errors.push({ name: 'password', message: 'Password is required' });
  }
  return errors;
};
</script>

<template>
  <div
    class="min-h-screen flex flex-col items-center justify-center bg-gradient-to-r from-white to-primary/20">
    <UContainer
      class="flex flex-col items-center justify-center w-full max-w-md bg-white rounded-lg p-8">
      <h1 class="text-2xl font-bold text-gray-800 mb-6">Mini Mitsuha</h1>
      <UAlert
        v-if="showDeactivatedBanner"
        class="w-full mb-4"
        color="error"
        variant="soft"
        title="User access has been deactivated"
        description="Please contact your administrator if you believe this is a mistake." />
      <UAuthForm
        class="text-black"
        title="Sign in with your email address"
        :validate="validate"
        :fields="credentials"
        :submit="{
          label: 'Sign In',
          class:
            'w-full bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
        }"
        @submit="signInWithEmail" />

      <ULink to="/forgot-password" class="text-blue-600 hover:underline text-sm"
        >Forgot Password?</ULink
      >
    </UContainer>
  </div>
</template>
