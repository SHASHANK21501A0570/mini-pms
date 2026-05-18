<script setup lang="ts">
import { ref, reactive } from 'vue';
import type { FormError, FormErrorEvent } from '@nuxt/ui';

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
});

const route = useRoute();
const id = route.params.id;

const { data: profileResponse } = await useFetch(`/api/profile/${id}`);

const profile = reactive<MemberProfile>(profileResponse.value as MemberProfile);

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
    await $fetch('/api/profile/' + id, {
      method: 'PUT',
      body: {
        ...profile,
        full_name: `${profile.last_name}, ${profile.first_name}${middleInitial}`,
      },
    });

    toast.add({
      title: 'Success',
      description: 'Team member updated successfully',
      color: 'success',
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update team member';
    toast.add({
      title: 'Error',
      description: message,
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
      <UHeader title="Edit Team Member">
        <template #right>
          <div class="flex space-x-4">
            <UButton to="/settings/team-members/all-members" color="neutral" variant="soft">
              Cancel
            </UButton>
            <UButton color="primary" type="submit">Save</UButton>
          </div>
        </template>
      </UHeader>

      <MemberCompleteForm v-model:profile="profile" :editing="true" />
    </UForm>
  </UPage>
</template>
