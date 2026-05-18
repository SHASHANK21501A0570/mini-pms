<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
});

const route = useRoute();
const patientId = route.params.id as string;

interface Patient {
  id: string;
  first_name: string;
  last_name: string;
  full_name: string;
  date_of_birth: string;
  email?: string;
  phone_number?: string;
  address_line_1?: string;
  address_line_2?: string;
  city?: string;
  state?: string;
  zip?: string;
}

const { data: patient, pending, error } = await useFetch<Patient>(`/api/patient/${patientId}`);

function formatDate(dateString: string | undefined): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const year = date.getFullYear();
  return `${month}-${day}-${year}`;
}
</script>

<template>
  <div class="p-8">
    <div class="flex items-center gap-4 mb-6">
      <UButton
        icon="i-lucide-arrow-left"
        color="neutral"
        variant="ghost"
        to="/patients" />
      <h1 class="text-2xl font-bold">Patient Details</h1>
    </div>

    <div v-if="pending" class="flex justify-center py-8">
      <UButton loading disabled>Loading...</UButton>
    </div>

    <div v-else-if="error" class="text-red-500">
      Error loading patient: {{ error.message }}
    </div>

    <div v-else-if="patient" class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <UCard>
        <template #header>
          <h3 class="text-lg font-semibold">Personal Information</h3>
        </template>

        <div class="space-y-4">
          <div>
            <label class="text-sm text-gray-500">Full Name</label>
            <p class="font-medium">{{ patient.full_name }}</p>
          </div>

          <div>
            <label class="text-sm text-gray-500">Date of Birth</label>
            <p class="font-medium">{{ formatDate(patient.date_of_birth) }}</p>
          </div>

          <div v-if="patient.email">
            <label class="text-sm text-gray-500">Email</label>
            <p class="font-medium">{{ patient.email }}</p>
          </div>

          <div v-if="patient.phone_number">
            <label class="text-sm text-gray-500">Phone</label>
            <p class="font-medium">{{ patient.phone_number }}</p>
          </div>
        </div>
      </UCard>

      <UCard>
        <template #header>
          <h3 class="text-lg font-semibold">Address</h3>
        </template>

        <div class="space-y-4">
          <div v-if="patient.address_line_1">
            <label class="text-sm text-gray-500">Street Address</label>
            <p class="font-medium">{{ patient.address_line_1 }}</p>
            <p v-if="patient.address_line_2" class="font-medium">{{ patient.address_line_2 }}</p>
          </div>

          <div v-if="patient.city || patient.state || patient.zip">
            <label class="text-sm text-gray-500">City, State ZIP</label>
            <p class="font-medium">
              {{ [patient.city, patient.state].filter(Boolean).join(', ') }}
              {{ patient.zip }}
            </p>
          </div>

          <div v-if="!patient.address_line_1 && !patient.city">
            <p class="text-gray-400 italic">No address on file</p>
          </div>
        </div>
      </UCard>
    </div>
  </div>
</template>
