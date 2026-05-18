<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
});
</script>

<template>
  <div class="p-8">
    <h1 class="text-2xl font-bold mb-6">Dashboard</h1>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <UCard>
        <template #header>
          <h3 class="text-lg font-semibold">Patients</h3>
        </template>
        <p class="text-gray-600">Manage your patient records</p>
        <template #footer>
          <UButton to="/patients" color="primary">View Patients</UButton>
        </template>
      </UCard>

      <UCard>
        <template #header>
          <h3 class="text-lg font-semibold">Team Members</h3>
        </template>
        <p class="text-gray-600">Manage your team</p>
        <template #footer>
          <UButton to="/settings/team-members/all-members" color="primary">View Team</UButton>
        </template>
      </UCard>

      <UCard>
        <template #header>
          <h3 class="text-lg font-semibold">Getting Started</h3>
        </template>
        <p class="text-gray-600">This is a minimal template. Extend it as needed.</p>
      </UCard>
    </div>
  </div>
</template>
