type AcceptableValues<T> = T | null | undefined;

type MemberProfile = {
  id?: string;
  first_name: string;
  last_name: string;
  middle_initial: string;
  suffix: string;
  preferred_name: string;
  phone_number: string;
  email: string;
  job_type: string;
  locations: (string | number | { location_id: number; security_roles?: string[] })[];
  primary_location: string;
  is_provider: AcceptableValues<boolean>;
  is_active: AcceptableValues<boolean>;
  separation_reason?: string | null;
  separation_date?: string | null;
  separation_notes?: string | null;
  separated_at?: string | null;
  separated_by?: string | null;
  license_number?: string | undefined;
  dea_number?: string | undefined;
  specialty_taxonomy?: string | undefined;
  provider?: {
    id?: number | null;
    provider_locations?: unknown[];
  };
};
