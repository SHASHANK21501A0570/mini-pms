<script setup lang="ts">
const props = defineProps<{ patientId: string }>();
const emit = defineEmits<{ saved: []; cancel: [] }>();

const { data: catalogData } = useFetch('/api/allergy-catalog');

const useCustom = ref(false);
const selectedAllergyName = ref('');
const customAllergyName = ref('');
const severity = ref('');
const reaction = ref('');
const notes = ref('');
const onsetDate = ref('');
const submitting = ref(false);
const errorMsg = ref('');

const allergyTypeMap = computed(() => {
  const map = new Map<string, string>();
  for (const item of catalogData.value?.allergies ?? []) {
    map.set(item.name, item.type);
  }
  return map;
});

const catalogGroups = computed(() => {
  const groups: Record<string, string[]> = {};
  for (const item of catalogData.value?.allergies ?? []) {
    if (!groups[item.type]) groups[item.type] = [];
    groups[item.type].push(item.name);
  }
  const labelMap: Record<string, string> = {
    medication: 'Medications',
    food: 'Food',
    environmental: 'Environmental',
    other: 'Other',
  };
  return Object.entries(groups).map(([type, items]) => ({
    label: labelMap[type] ?? type,
    items,
  }));
});

const severityOptions = ['mild', 'moderate', 'severe'];

function toStr(val: unknown): string {
  if (!val) return '';
  if (typeof val === 'string') return val;
  return (val as any).label ?? (val as any).name ?? String(val);
}

async function submit() {
  const name = useCustom.value ? customAllergyName.value.trim() : toStr(selectedAllergyName.value);
  if (!name) {
    errorMsg.value = 'Please enter an allergy name.';
    return;
  }
  const type = useCustom.value ? '' : (allergyTypeMap.value.get(name) ?? '');

  submitting.value = true;
  errorMsg.value = '';
  try {
    await $fetch(`/api/patient/${props.patientId}/allergies`, {
      method: 'POST',
      body: { name, type, severity: severity.value, reaction: reaction.value, notes: notes.value, onsetDate: onsetDate.value || null },
    });
    emit('saved');
  } catch (e: any) {
    errorMsg.value = e?.data?.statusMessage ?? 'Failed to save allergy.';
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div class="space-y-4 p-4 border rounded-lg bg-gray-50 dark:bg-gray-800/50">
    <div class="flex items-center gap-3">
      <span class="text-sm font-medium text-gray-600 dark:text-gray-400">Allergy source:</span>
      <UButtonGroup size="sm">
        <UButton
          :color="!useCustom ? 'primary' : 'neutral'"
          :variant="!useCustom ? 'solid' : 'outline'"
          @click="useCustom = false; selectedAllergyName = ''"
        >
          Common allergies
        </UButton>
        <UButton
          :color="useCustom ? 'primary' : 'neutral'"
          :variant="useCustom ? 'solid' : 'outline'"
          @click="useCustom = true; customAllergyName = ''"
        >
          Custom
        </UButton>
      </UButtonGroup>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <UFormField label="Allergy" required>
        <USelectMenu
          v-if="!useCustom"
          v-model="selectedAllergyName"
          :items="catalogGroups"
          placeholder="Search allergies..."
          searchable
          class="w-full"
        />
        <UInput
          v-else
          v-model="customAllergyName"
          placeholder="e.g. Latex, specific medication..."
          class="w-full"
        />
      </UFormField>

      <UFormField label="Severity">
        <USelectMenu
          v-model="severity"
          :items="severityOptions"
          placeholder="Select severity..."
          class="w-full"
        />
      </UFormField>

      <UFormField label="Reaction">
        <UInput
          v-model="reaction"
          placeholder="e.g. Hives, anaphylaxis, GI distress..."
          class="w-full"
        />
      </UFormField>

      <UFormField label="Onset date">
        <UInput v-model="onsetDate" type="date" class="w-full" />
      </UFormField>

      <UFormField label="Notes" class="md:col-span-2">
        <UTextarea
          v-model="notes"
          placeholder="Any additional notes..."
          :rows="2"
          class="w-full"
        />
      </UFormField>
    </div>

    <p v-if="errorMsg" class="text-sm text-red-500">{{ errorMsg }}</p>

    <div class="flex gap-2 justify-end">
      <UButton color="neutral" variant="outline" @click="emit('cancel')">Cancel</UButton>
      <UButton :loading="submitting" @click="submit">Save Allergy</UButton>
    </div>
  </div>
</template>
