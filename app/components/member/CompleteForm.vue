<script setup lang="ts">
import { watch } from 'vue';

const profile = defineModel<MemberProfile>('profile', { required: true });
const props = defineProps<{
  editing: boolean;
}>();

watch(
  () => profile.value.first_name,
  (newValue) => {
    if (newValue) {
      profile.value.first_name = capitalizeFirstLetter(newValue);
    }
  }
);

watch(
  () => profile.value.last_name,
  (newValue) => {
    if (newValue) {
      profile.value.last_name = capitalizeFirstLetter(newValue);
    }
  }
);

watch(
  () => profile.value.middle_initial,
  (newValue) => {
    if (newValue) {
      profile.value.middle_initial = newValue.toUpperCase();
    }
  }
);

const capitalizeFirstLetter = (string: string) => {
  return string.charAt(0).toUpperCase() + string.slice(1);
};

const jobTypeOptions = [
  'Dentist',
  'Dental Therapist',
  'Advanced Dental Therapist',
  'Hygienist',
  'Licensed Dental Assistant',
  'Unlicensed Dental Assistant',
  'Greeter',
  'Biller',
  'PCC',
  'DOM',
  'ADOM',
];

const providerJobTypes = ['Dentist', 'Dental Therapist', 'Advanced Dental Therapist', 'Hygienist'];

watch(
  () => profile.value.job_type,
  (newJobType) => {
    if (providerJobTypes.includes(newJobType)) {
      profile.value.is_provider = true;
    }
  }
);

function onCreate(item: string) {
  jobTypeOptions.push(item);
  profile.value.job_type = item;
  profile.value.is_provider = providerJobTypes.includes(item);
}
</script>

<template>
  <UContainer>
    <UCard class="my-6">
      <template #header>
        <h3 class="text-lg font-medium">Personal Information</h3>
      </template>

      <div class="space-y-4">
        <div class="grid grid-cols-8 gap-4">
          <UFormField label="First Name" name="first_name" required class="col-span-3">
            <UInput
              v-model="profile.first_name"
              class="w-full"
              placeholder="First Name"
              maxlength="64" />
          </UFormField>

          <UFormField label="MI" name="middle_initial" class="col-span-1">
            <UInput v-model="profile.middle_initial" placeholder="M.I." maxlength="1" />
          </UFormField>

          <UFormField label="Last Name" name="last_name" required class="col-span-3">
            <UInput
              v-model="profile.last_name"
              class="w-full"
              placeholder="Last Name"
              maxlength="64" />
          </UFormField>

          <UFormField label="Suffix" name="suffix" class="col-span-1">
            <UInput v-model="profile.suffix" placeholder="Jr.,Sr.,IV" maxlength="20" />
          </UFormField>
        </div>

        <UFormField label="Preferred Name" name="preferred_name">
          <UInput
            v-model="profile.preferred_name"
            placeholder="Prefers to be called..."
            maxlength="64" />
        </UFormField>

        <UFormField label="Email" name="email" required>
          <UInput
            v-model="profile.email"
            class="w-120"
            autocomplete="off"
            type="email"
            :disabled="props.editing" />
        </UFormField>

        <UFormField label="Phone Number" name="phone_number">
          <UInput v-model="profile.phone_number" class="w-80" />
        </UFormField>

        <UFormField label="Job Title" name="job_type">
          <USelectMenu
            v-model="profile.job_type"
            class="w-120 h-8"
            :items="jobTypeOptions"
            placeholder="Select job type"
            create-item
            :search-input="{
              placeholder: 'Other job type',
            }"
            @create="onCreate" />
        </UFormField>

        <UFormField label="Provider" name="is_provider">
          <URadioGroup
            v-model="profile.is_provider"
            orientation="horizontal"
            :items="[
              { label: 'Yes', value: true },
              { label: 'No', value: false },
            ]" />
          <template #help>
            <span class="text-xs text-muted-foreground">
              Select "Yes" if this team member will provide clinical services
            </span>
          </template>
        </UFormField>
      </div>
    </UCard>
  </UContainer>
</template>
