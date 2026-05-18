import type { ProfileData, LocationItem } from '~/utils/profileTypes';

export const useProfileSettingsStore = defineStore('profileSettings', () => {
  const id = ref('');
  const name = ref<string | null>('');
  const jobType = ref<string | null>('');
  const location = ref<string | null>('');
  const locationId = ref<number | null>(null);
  const locations = ref<string[]>([]);
  const profileSettings = ref<ProfileData>();

  function initializeProfileSettings(settings: ProfileData | undefined | null) {
    if (!settings) return;

    const cleanSettings = JSON.parse(JSON.stringify(settings)) as unknown as ProfileData;

    profileSettings.value = cleanSettings;

    id.value = cleanSettings.id || '';
    name.value = cleanSettings.full_name || '';
    jobType.value = cleanSettings.job_type || '';
    location.value = cleanSettings.selected_location?.locations?.name ?? null;
    locationId.value = cleanSettings.selected_location?.location_id ?? null;
    if (Array.isArray(cleanSettings.locations)) {
      const normalized = cleanSettings.locations
        .map((l: LocationItem) => {
          const label = l.locations?.name || (Number.isFinite(l.location_id) ? String(l.location_id) : '');
          return label ? label : null;
        })
        .filter(Boolean) as string[];
      locations.value = normalized;
    } else {
      locations.value = [];
    }
  }

  async function updateSelectedLocation(locationName: string) {
    const foundLocationId = findLocationByName(locationName, profileSettings.value?.locations ?? []);

    const { error } = await useFetch('/api/profile/location', {
      method: 'put',
      body: { locationId: foundLocationId },
    });

    if (!error.value) {
      location.value = locationName;
      locationId.value = foundLocationId || null;

      if (profileSettings.value) {
        const selectedLocationData = profileSettings.value.locations?.find(
          (loc: LocationItem) => loc.location_id === foundLocationId
        );

        if (selectedLocationData) {
          const cleanSelectedLocation = {
            location_id: selectedLocationData.location_id,
            locations: selectedLocationData.locations ? {
              name: selectedLocationData.locations.name || ''
            } : { name: '' }
          };

          profileSettings.value = {
            ...profileSettings.value,
            selected_location: cleanSelectedLocation
          };
        }
      }
    }

    return { error: error.value };
  }

  function findLocationByName(locationName: string, locations: ProfileData['locations']) {
    return locations?.find((location: LocationItem) => {
      const label = location.locations?.name || (Number.isFinite(location.location_id) ? String(location.location_id) : '');
      return label === locationName;
    })?.location_id;
  }

  return {
    id,
    name,
    jobType,
    location,
    locationId,
    locations,
    profileSettings,
    initializeProfileSettings,
    updateSelectedLocation,
    findLocationByName,
  };
});
