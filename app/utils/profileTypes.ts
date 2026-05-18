// Location data structure for profile settings
export interface LocationData {
  location_id: number;
  locations: {
    name: string;
  };
}

// Extended profile data including location information
export interface ProfileData {
  id: string;
  full_name?: string;
  job_type?: string;
  email?: string;
  locations?: LocationData[];
  selected_location?: LocationData | null;
}

// Type for location name lookup function
export interface LocationItem {
  location_id: number;
  locations?: {
    name?: string;
  };
}
