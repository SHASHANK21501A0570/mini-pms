<script setup lang="ts">
import type { FormError, FormErrorEvent } from '@nuxt/ui';

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
});

const profile = reactive<MemberProfile>({
  first_name: '',
  last_name: '',
  middle_initial: '',
  suffix: '',
  preferred_name: '',
  email: '',
  phone_number: '',
  job_type: '',
  locations: [],
  primary_location: '',
  is_provider: false,
  is_active: true,
});

const validate = (state: Partial<typeof profile>): FormError[] => {
  const errors: FormError[] = [];
  if (!state.first_name) errors.push({ name: 'first_name', message: 'Required' });
  if (!state.last_name) errors.push({ name: 'last_name', message: 'Required' });
  if (!state.email) errors.push({ name: 'email', message: 'Required' });

  return errors;
};

const toast = useToast();

const onSubmit = async () => {
  try {
    const middleInitial = profile.middle_initial ? ` ${profile.middle_initial}` : '';
    await $fetch('/api/profile', {
      method: 'POST',
      body: {
        ...profile,
        full_name: `${profile.last_name}, ${profile.first_name}${middleInitial}`,
      },
    });

    toast.add({
      title: 'Success',
      description: 'Team member added successfully',
      color: 'success',
    });

    await navigateTo('/settings/team-members/all-members');
  } catch (error) {
    toast.add({
      title: 'Error',
      description: error instanceof Error ? error.message : 'Failed to add team member',
      color: 'error',
    });
  }
};

async function onError(event: FormErrorEvent) {
  if (event?.errors?.[0]?.id) {
    const element = document.getElementById(event.errors[0].id);
    element?.focus();
    element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}
</script>

<template>
  <UPage>
    <UForm :validate="validate" :state="profile" @submit="onSubmit" @error="onError">
      <UHeader title="Add a Team Member">
        <template #right>
          <div class="flex space-x-4">
            <UButton to="/settings/team-members/all-members" color="neutral" variant="soft">
              Cancel
            </UButton>
            <UButton color="primary" type="submit">Save</UButton>
          </div>
        </template>
      </UHeader>

      <MemberCompleteForm v-model:profile="profile" :editing="false" />
    </UForm>
  </UPage>
</template>
