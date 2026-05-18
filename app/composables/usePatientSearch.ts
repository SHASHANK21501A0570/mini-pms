interface Patient {
  id: string;
  name: string;
  initials: string;
  dob: string;
  phone: string;
  email?: string;
}

const formatDob = (dateString: string): string => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const year = date.getFullYear();
  return `${month}-${day}-${year}`;
};

const mapPatientResponse = (patients: Patient[]) => {
  return patients.map((patient: Patient) => ({
    id: patient.id,
    name: patient.name,
    initials: patient.initials,
    dob: formatDob(patient.dob),
    phone: patient.phone,
    email: patient.email,
  }));
};

export const usePatientSearch = () => {
  const searchQuery = ref('');
  const searchResults = ref<Patient[]>([]);
  const isSearching = ref(false);
  const searchError = ref('');
  const showSearchDropdown = ref(false);

  const debouncedSearch = async (query: string) => {
    const trimmedQuery = query.trim();

    if (!trimmedQuery || trimmedQuery.length < 2) {
      searchResults.value = [];
      isSearching.value = false;
      searchError.value = '';
      return;
    }

    isSearching.value = true;
    searchError.value = '';

    try {
      const response = await $fetch('/api/patient/query', {
        method: 'GET',
        query: {
          search: trimmedQuery,
        },
      }) as { patients?: Patient[] };

      searchResults.value = response.patients ? mapPatientResponse(response.patients) : [];
    } catch {
      searchError.value = 'Failed to search patients';
      searchResults.value = [];
    } finally {
      isSearching.value = false;
    }
  };

  let debounceTimer: ReturnType<typeof setTimeout>;
  const debouncedSearchCall = (query: string) => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => debouncedSearch(query), 300);
  };

  watch(searchQuery, (newQuery) => {
    debouncedSearchCall(newQuery);
  });

  const hideSearchDropdown = () => {
    setTimeout(() => {
      showSearchDropdown.value = false;
    }, 150);
  };

  const clearSearch = () => {
    searchQuery.value = '';
    searchResults.value = [];
    showSearchDropdown.value = false;
  };

  return {
    searchQuery,
    searchResults,
    isSearching,
    searchError,
    showSearchDropdown,
    hideSearchDropdown,
    clearSearch,
  };
};
