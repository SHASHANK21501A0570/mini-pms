<script setup lang="ts">
interface Patient {
  id: string;
  name: string;
  initials: string;
  dob: string;
  phone?: string;
  email?: string;
}

const {
  searchQuery,
  searchResults,
  isSearching,
  searchError,
  showSearchDropdown,
  hideSearchDropdown,
  clearSearch,
} = usePatientSearch();

const selectPatient = (patient: Patient) => {
  clearSearch();
  navigateTo(`/patients/${patient.id}`);
};
</script>

<template>
  <div class="relative w-96">
    <div class="relative">
      <UInput
        v-model="searchQuery"
        class="w-92"
        placeholder="Search by name or date of birth (MM-DD-YYYY)"
        icon="i-lucide-search"
        color="neutral"
        variant="outline"
        @focus="showSearchDropdown = true"
        @blur="hideSearchDropdown" />
      <div
        v-if="isSearching"
        class="absolute inset-y-0 right-8 flex items-center pointer-events-none">
        <UIcon name="i-lucide-loader-2" class="w-4 h-4 text-muted animate-spin" />
      </div>
    </div>

    <!-- Search Results Dropdown -->
    <div
      v-if="showSearchDropdown && searchQuery.trim() && searchResults.length > 0"
      class="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-50 max-h-96 overflow-y-auto">
      <div
        v-for="patient in searchResults"
        :key="patient.id"
        class="p-3 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer border-b border-gray-200 dark:border-gray-700 last:border-b-0"
        @mousedown.prevent="selectPatient(patient)">
        <div class="flex items-center gap-3">
          <div
            class="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center text-white font-medium text-xs flex-shrink-0">
            {{ patient.initials }}
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-gray-900 dark:text-white truncate mb-1">
              {{ patient.name }}
            </p>
            <p class="text-xs text-gray-600 dark:text-gray-400">
              DOB: {{ patient.dob }} • ID: {{ patient.id.split('-')[0] }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- No Results Message -->
    <div
      v-if="showSearchDropdown && searchQuery.trim() && !isSearching && searchResults.length === 0"
      class="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-50 p-3">
      <div class="text-center text-gray-500 dark:text-gray-400">
        <UIcon name="i-lucide-search-x" class="w-6 h-6 mx-auto mb-2" />
        <p class="text-sm">No patients found</p>
      </div>
    </div>

    <!-- Error Message -->
    <div
      v-if="showSearchDropdown && searchError"
      class="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-red-200 dark:border-red-700 rounded-md shadow-lg z-50 p-3">
      <div class="text-center text-red-600 dark:text-red-400">
        <UIcon name="i-lucide-alert-circle" class="w-6 h-6 mx-auto mb-2" />
        <p class="text-sm">{{ searchError }}</p>
      </div>
    </div>
  </div>
</template>
