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

interface PatientAllergy {
  id: string;
  name: string;
  type: string | null;
  severity: string | null;
  reaction: string | null;
  notes: string | null;
  status: string;
  onset_date: string | null;
  created_at: string;
}

const { data: patient, pending, error } = await useFetch<Patient>(`/api/patient/${patientId}`);

const { data: allergiesData, refresh: refreshAllergies } = useFetch<{ allergies: PatientAllergy[] }>(
  `/api/patient/${patientId}/allergies`
);

const showAllergyForm = ref(false);

const severityColor = (severity: string) => {
  if (severity === 'severe') return 'error';
  if (severity === 'moderate') return 'warning';
  return 'success';
};

const typeLabel = (type: string | null) => {
  if (!type) return null;
  return type.charAt(0).toUpperCase() + type.slice(1);
};

async function deleteAllergy(allergyId: string) {
  await $fetch(`/api/patient/${patientId}/allergies/${allergyId}`, { method: 'DELETE' });
  refreshAllergies();
}

async function onAllergySaved() {
  showAllergyForm.value = false;
  refreshAllergies();
}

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

    <div v-else-if="patient">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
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

      <!-- AI Assistant Section -->
      <div class="mt-6">
        <UCard>
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon name="i-lucide-bot" class="text-primary-500 w-5 h-5" />
              <h3 class="text-lg font-semibold">AI Medical Assistant</h3>
              <UBadge color="primary" variant="soft" size="xs">Powered by Llama 3.3</UBadge>
            </div>
          </template>
          <PatientAiChat :patient-id="patientId" />
        </UCard>
      </div>

      <!-- Allergies Section -->
      <div class="mt-6">
        <UCard>
          <template #header>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <h3 class="text-lg font-semibold">Allergies</h3>
                <UBadge
                  v-if="allergiesData?.allergies?.length"
                  color="error"
                  variant="soft"
                  size="sm"
                >
                  {{ allergiesData.allergies.length }}
                </UBadge>
              </div>
              <UButton
                icon="i-lucide-plus"
                size="sm"
                :color="showAllergyForm ? 'neutral' : 'primary'"
                :variant="showAllergyForm ? 'outline' : 'solid'"
                @click="showAllergyForm = !showAllergyForm"
              >
                {{ showAllergyForm ? 'Cancel' : 'Add Allergy' }}
              </UButton>
            </div>
          </template>

          <div class="space-y-4">
            <PatientAllergyForm
              v-if="showAllergyForm"
              :patient-id="patientId"
              @saved="onAllergySaved"
              @cancel="showAllergyForm = false"
            />

            <template v-if="allergiesData?.allergies?.length">
              <div
                v-for="allergy in allergiesData.allergies"
                :key="allergy.id"
                class="flex items-start justify-between p-3 rounded-lg border border-gray-200 dark:border-gray-700"
              >
                <div class="flex-1 min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="font-medium">{{ allergy.name }}</span>
                    <UBadge
                      v-if="allergy.severity"
                      :color="severityColor(allergy.severity)"
                      variant="soft"
                      size="xs"
                    >
                      {{ allergy.severity }}
                    </UBadge>
                    <UBadge
                      v-if="allergy.type"
                      color="neutral"
                      variant="soft"
                      size="xs"
                    >
                      {{ typeLabel(allergy.type) }}
                    </UBadge>
                  </div>
                  <p v-if="allergy.reaction" class="text-sm text-gray-500 mt-1">
                    Reaction: {{ allergy.reaction }}
                  </p>
                  <p v-if="allergy.notes" class="text-sm text-gray-400 italic mt-1">
                    {{ allergy.notes }}
                  </p>
                </div>
                <UButton
                  icon="i-lucide-trash-2"
                  color="error"
                  variant="ghost"
                  size="xs"
                  class="ml-3 shrink-0"
                  @click="deleteAllergy(allergy.id)"
                />
              </div>
            </template>

            <p v-else-if="!showAllergyForm" class="text-gray-400 italic">
              No allergies on file
            </p>
          </div>
        </UCard>
      </div>
    </div>
  </div>
</template>
