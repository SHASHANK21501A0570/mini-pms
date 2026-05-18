<script setup lang="ts">
import { h } from 'vue';

import type { TableColumn } from '@nuxt/ui';

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
});

type PatientTableRow = {
  id: string;
  full_name: string;
  date_of_birth: string;
  email?: string;
  phone_number?: string;
};

const page = ref(1);
const total = ref(0);

const patients = ref<PatientTableRow[]>([]);

onMounted(async () => {
  const data = await $fetch<{ patients: PatientTableRow[]; total: number }>('/api/patient', {
    method: 'get',
    query: {
      page: page.value,
    },
  });

  patients.value = data.patients;
  total.value = data.total;
});

const searchName = ref<string>('');

watch([searchName, page], async () => {
  const nameTerm = searchName.value.trim();

  if (nameTerm.length >= 2) {
    const data = await $fetch<{ patients: PatientTableRow[]; total: number }>('/api/patient/query', {
      method: 'get',
      query: {
        search: nameTerm,
        page: page.value,
      },
    });

    patients.value = data.patients;
    total.value = data.total;
  } else {
    const data = await $fetch<{ patients: PatientTableRow[]; total: number }>('/api/patient', {
      method: 'get',
      query: {
        page: page.value,
      },
    });

    patients.value = data.patients;
    total.value = data.total;
  }
});

const columns: TableColumn<PatientTableRow>[] = [
  {
    id: 'full_name',
    accessorKey: 'full_name',
    header: 'Name',
  },
  {
    accessorKey: 'date_of_birth',
    header: 'Date of Birth',
    cell: ({ row }) => {
      const dateString = row.getValue('date_of_birth') as string;
      if (!dateString) return h('div', '');

      const date = new Date(dateString);
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const year = date.getFullYear();

      return h('div', `${month}-${day}-${year}`);
    },
  },
  {
    accessorKey: 'email',
    header: 'Email',
  },
  {
    accessorKey: 'phone_number',
    header: 'Phone',
  },
];
</script>

<template>
  <div class="p-4 space-y-6">
    <div class="flex justify-between items-center mx-8">
      <h1 class="text-2xl font-bold">Patients</h1>
    </div>

    <UTable :data="patients" :columns="columns" class="flex-1 mx-8">
      <template #full_name-header>
        <div class="flex flex-col items-center">
          <label>Full Name</label>
          <UInput v-model="searchName" placeholder="Search by name" />
        </div>
      </template>
      <template #full_name-cell="{ row }">
        <ULink :to="`/patients/${row.original.id}`" class="text-blue-600 hover:underline">
          {{ row.original.full_name }}
        </ULink>
      </template>
    </UTable>

    <div class="flex justify-center">
      <UPagination
        v-model:page="page"
        :sibling-count="2"
        active-color="neutral"
        show-edges
        :total="total" />
    </div>
  </div>
</template>
