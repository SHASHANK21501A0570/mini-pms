<script setup lang="ts">
import { computed, ref } from 'vue';
import { storeToRefs } from 'pinia';

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
});

interface LocationMember {
  id: string;
  name: string | null;
  email: string | null;
  jobType: string | null;
  isActive: boolean | null;
  isProvider: boolean | null;
}

const profileSettingsStore = useProfileSettingsStore();
const { locationId: selectedLocationId } = storeToRefs(profileSettingsStore);

const {
  data: profiles,
  pending: profilesPending,
  error: profilesError,
  refresh: refreshProfiles,
} = await useAsyncData<LocationMember[]>(
  () => `all-team-members-${selectedLocationId.value || 'none'}`,
  async () => {
    if (!selectedLocationId.value) {
      return [] as LocationMember[];
    }

    return await $fetch<LocationMember[]>('/api/profile/location-members', {
      params: { locationId: selectedLocationId.value },
    });
  },
  { watch: [selectedLocationId] }
);

onMounted(() => {
  if (selectedLocationId.value && (!profiles.value || profiles.value.length === 0)) {
    refreshProfiles();
  }
});

const searchName = ref('');

const filteredProfiles = computed(() => {
  if (!profiles.value) return [];

  if (!searchName.value.trim()) {
    return profiles.value;
  }

  const searchTerm = searchName.value.toLowerCase();
  return profiles.value.filter(
    (profile) =>
      profile.name?.toLowerCase().includes(searchTerm) ||
      profile.email?.toLowerCase().includes(searchTerm)
  );
});

function getMemberDescription(member: LocationMember): string {
  const parts: string[] = [];

  if (member.email) {
    parts.push(member.email);
  }

  if (member.isActive === false) {
    parts.push('User Access Off');
  }

  return parts.join(' | ');
}
</script>

<template>
  <UPage>
    <UHeader title="Team Members" />
    <UContainer class="p-12 space-y-4">
      <div class="p-12 m-4">
        <UButton icon="i-lucide-user-plus" to="/settings/team-members/add-member">
          Add a Team Member
        </UButton>
      </div>
      <div class="p-12 m-4">
        <UInput v-model="searchName" icon="i-lucide-search" placeholder="Search by name" />
      </div>
      <div class="flex">
        <UPageList class="w-2/3">
          <div v-if="profilesPending" class="p-4 text-center">
            <span>Loading team members...</span>
          </div>
          <div v-else-if="profilesError" class="p-4 text-center text-red-600">
            <span>Error loading team members. Please try again.</span>
          </div>
          <div v-else-if="!selectedLocationId" class="p-4 text-center text-gray-500">
            <span>Please select a location to view team members.</span>
          </div>
          <div v-else-if="filteredProfiles.length === 0" class="p-4 text-center text-gray-500">
            <span v-if="searchName.trim()">No team members found matching your search.</span>
            <span v-else>No team members found for this location.</span>
          </div>
          <UPageCard
            v-for="(profile, index) in filteredProfiles"
            v-else
            :key="profile.id"
            variant="ghost">
            <template #body>
              <div class="flex items-center gap-2">
                <div>{{ index + 1 }}</div>
                <UAvatar :alt="profile.name || 'Team member'" />

                <UUser
                  :to="`/settings/team-members/${profile.id}/edit`"
                  :name="profile.name || 'Unknown'"
                  :description="getMemberDescription(profile)"
                  size="xl" />
              </div>
            </template>
          </UPageCard>
        </UPageList>
      </div>
    </UContainer>
  </UPage>
</template>
