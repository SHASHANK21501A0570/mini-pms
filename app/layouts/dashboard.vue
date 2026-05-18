<script setup lang="ts">
const client = useSupabaseClient();
const user = useSupabaseUser();
const useProfileSettings = useProfileSettingsStore();

// Initialize profile settings if not already loaded
if (!useProfileSettings.profileSettings || !useProfileSettings.locations.length) {
  const { data: profile } = await useFetch('/api/profile/' + user.value?.id);
  useProfileSettings.initializeProfileSettings(profile.value);
}

const { name, location, locations } = storeToRefs(useProfileSettings);

watch(location, (newValue) => {
  if (newValue) {
    useProfileSettings.updateSelectedLocation(newValue);
    window.location.reload();
  }
});

const items = ref([
  [
    { label: 'Change My Password', to: '/update-password' },
  ],
]);

const navigation = computed(() => {
  return [
    [
      {
        label: 'Dashboard',
        icon: 'i-lucide-home',
        to: '/dashboard',
      },
      {
        label: 'Patients',
        icon: 'i-lucide-users',
        to: '/patients',
      },
      {
        label: 'Team Members',
        icon: 'i-lucide-user-cog',
        to: '/settings/team-members/all-members',
      },
    ],
  ];
});

async function logout() {
  try {
    await client.auth.signOut();
    navigateTo('/login');
  } catch {
    // Handle error silently
  }
}
</script>

<template>
  <div>
    <UHeader>
      <template #left>
        <UDropdownMenu
          :items="navigation"
          :ui="{
            content: 'w-54',
          }">
          <UButton id="main-menu" icon="i-lucide-menu" color="neutral" variant="outline" />
        </UDropdownMenu>

        <NavbarPatientSearch />
      </template>
      <template #right>
        <UAvatar :alt="name || undefined" size="lg" />

        <UDropdownMenu
          :items="items"
          :ui="{
            content: 'w-54',
          }">
          <UButton :label="name" color="neutral" variant="outline" />
        </UDropdownMenu>
        <USelectMenu
          v-model="location"
          :items="locations"
          :ui="{
            content: 'w-64',
          }" />
        <UColorModeButton />

        <UButton color="neutral" variant="outline" label="Logout" @click="logout" />
      </template>
    </UHeader>
    <NuxtLoadingIndicator />

    <slot />
  </div>
</template>
