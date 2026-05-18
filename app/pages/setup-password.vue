<script setup lang="ts">
import z from 'zod';

import type { FormSubmitEvent, FormError } from '@nuxt/ui';

definePageMeta({
  layout: 'default',
  colorMode: 'light',
});

const client = useSupabaseClient();
const route = useRoute();

if (route.query.code) {
  const { error } = await client.auth.exchangeCodeForSession(route.query.code as string);
  if (error) {
    console.error('Error setting session:', error);
  }
  navigateTo('/setup-password');
}

if (route.hash) {
  const { error } = await client.auth.setSession({
    access_token: route.hash.split('&')[0].split('=')[1],
    refresh_token: route.hash.split('&')[2].split('=')[1],
  });

  if (error) {
    console.error('Error setting session:', error);
  }

  navigateTo('/setup-password');
}

const passwordSchema = z.object({
  password: z.string().min(8, 'Must be at least 8 characters'),
  confirmPassword: z.string().min(8, 'Must be at least 8 characters'),
});

type PasswordSchema = z.output<typeof passwordSchema>;

async function onSubmit(payload: FormSubmitEvent<PasswordSchema>) {
  if (payload.data.password !== payload.data.confirmPassword) {
    return;
  }

  await updatePassword(payload.data.password);
}

const toast = useToast();
async function updatePassword(password: string) {
  const { error } = await client.auth.updateUser({
    password,
  });

  if (error) {
    console.error('Error updating password:', error);
    toast.add({
      title: 'Error updating password',
      description: error.message,
      icon: 'i-lucide-alert-circle',
      color: 'error',
    });
    return;
  } else {
    toast.add({
      title: 'Password updated',
      description: 'Your password has been updated',
      icon: 'i-lucide-check-circle',
      color: 'success',
    });
    await client.auth.signOut();
    navigateTo('/login');
  }
}

const fields = [
  {
    name: 'password',
    type: 'password' as const,
    label: 'New Password',
    placeholder: 'Enter your new password',
    required: true,
  },
  {
    name: 'confirmPassword',
    type: 'password' as const,
    label: 'Confirm Password',
    placeholder: 'Confirm your new password',
    required: true,
  },
];

const validate = (state: Partial<PasswordSchema>): FormError[] => {
  const errors: FormError[] = [];
  if (state.password !== state.confirmPassword) {
    errors.push({ name: 'confirmPassword', message: 'Passwords do not match' });
  }
  return errors;
};
</script>

<template>
  <div class="min-h-screen flex flex-col items-center justify-center py-8 bg-white">
    <div class="w-full max-w-md flex flex-col items-center mb-8">
      <UAuthForm
        :schema="passwordSchema"
        :validate="validate"
        title="Update Password"
        :description="`Enter your new password`"
        name="update-password"
        icon="i-lucide-lock"
        :fields="fields"
        @submit="onSubmit" />
    </div>
  </div>
</template>
