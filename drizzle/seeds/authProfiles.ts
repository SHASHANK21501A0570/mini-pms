import { createClient } from '@supabase/supabase-js';
import type db from '../index.js';
import { profile, profileLocation, location } from '../schema';

export default async function seed(db: db) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    console.warn('  SUPABASE_URL or SUPABASE_SERVICE_KEY not set, skipping auth profile creation');
    return;
  }

  // Create Supabase admin client
  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  // Get all auth users via admin API
  const { data: authData, error } = await supabase.auth.admin.listUsers();

  if (error) {
    console.error('  Error fetching auth users:', error.message);
    return;
  }

  if (!authData.users || authData.users.length === 0) {
    console.warn('  No auth users found, skipping profile creation');
    return;
  }

  // Get all locations
  const locations = await db.select({ id: location.id }).from(location);

  if (locations.length === 0) {
    console.warn('  No locations found, skipping profile creation');
    return;
  }

  // Create profiles for each auth user
  for (const user of authData.users) {
    const fullName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Unknown';
    const nameParts = fullName.split(' ');
    const firstName = nameParts[0] || 'Unknown';
    const lastName = nameParts.slice(1).join(' ') || 'User';

    // Insert profile
    await db.insert(profile).values({
      id: user.id,
      email: user.email || '',
      full_name: fullName,
      first_name: firstName,
      last_name: lastName,
      is_active: true,
      is_provider: false,
      job_type: 'Admin',
    }).onConflictDoNothing();

    // Add profile to all locations with admin role
    for (const loc of locations) {
      await db.insert(profileLocation).values({
        profile_id: user.id,
        location_id: loc.id,
        security_roles: ['admin'],
      }).onConflictDoNothing();
    }
  }

  console.warn(`  Created profiles for ${authData.users.length} auth user(s)`);
}
