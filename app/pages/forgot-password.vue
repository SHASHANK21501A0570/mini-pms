<script setup lang="ts">
import { ref } from 'vue';

import type { FormError } from '@nuxt/ui';

definePageMeta({
  layout: 'default',
  colorMode: 'light',
});

const client = useSupabaseClient();
const toast = useToast();
const config = useRuntimeConfig();

const disabled = ref(false);
const delay = 10000;

async function resetPassword(payload: { data: { email: string } }) {
  const emailExists = await $fetch('/api/profile/query', {
    method: 'get',
    query: {
      email: payload.data.email,
    },
  });

  if (!emailExists) {
    disabled.value = true;
    toast.add({
      title: 'Error',
      description: `Email does not exist. Retrying in ${delay / 1000} seconds.`,
      color: 'error',
    });
    setTimeout(() => {
      disabled.value = false;
    }, delay);
    return;
  }

  // Update this URL to your production domain
  const redirectUrl = `${window.location.origin}/setup-password`;

  const { error } = await client.auth.resetPasswordForEmail(payload.data.email, {
    redirectTo: redirectUrl,
  });

  if (error) {
    console.error('Error sending password reset email:', error);
    toast.add({
      title: 'Error',
      description: error.message,
      color: 'error',
    });
  } else {
    toast.add({
      title: 'Success',
      description: 'Password reset email sent successfully',
      color: 'success',
    });
  }
}

const fields = [
  {
    name: 'email',
    type: 'email' as const,
    placeholder: 'Enter your email',
    required: true,
  },
];

const validate = (fields: { email?: string }): FormError[] => {
  const errors: FormError[] = [];
  if (!fields.email) {
    errors.push({ name: 'email', message: 'Email is required' });
  }
  return errors;
};
</script>

<template>
  <div class="min-h-screen flex flex-col items-center justify-between py-8 bg-white">
    <div class="w-full max-w-md flex flex-col items-center mb-8">
      <h1 class="text-2xl font-bold text-gray-800 mb-6">Mini Mitsuha</h1>

      <UAuthForm
        :validate="validate"
        title="Forgot Password"
        :description="`Enter your email to reset your password`"
        name="forgot-password"
        :fields="fields"
        :submit="{
          disabled: disabled,
        }"
        @submit="resetPassword" />
    </div>
  </div>
</template>
