# Mini-Mitsuha

A minimal starter template for building practice management applications with Nuxt 4, Supabase, and Drizzle ORM.

## Features

- Authentication with Supabase (login, forgot password, setup password)
- Dashboard layout with sidebar navigation
- Patient list and detail pages
- Team member management (list, add, edit)
- Database schema with Drizzle ORM
- Seed system for sample data

## Tech Stack

- **Framework**: Nuxt 4 with Vue 3 Composition API
- **TypeScript**: Full type safety
- **Database**: PostgreSQL with Drizzle ORM (schema/push/seed)
- **Authentication**: Supabase Auth
- **API**: Supabase Client (server-side)
- **UI**: Nuxt UI Pro with Tailwind CSS
- **State Management**: Pinia

## Prerequisites

- Node.js 18+
- PostgreSQL database
- Supabase project

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

Copy the example environment file and configure your settings:

```bash
cp .env.example .env
```

Update the following values:

```env
# Supabase Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-supabase-anon-key
SUPABASE_SERVICE_KEY=your-supabase-service-role-key
# Database Configuration (for Drizzle ORM)
DATABASE_URL="postgresql://postgres.[projectId]:[password]@[region].pooler.supabase.com:5432/postgres"
```

### 3. Database Setup

Push the schema to your database:

```bash
npm run db:push
```

This will:

1. Push the Drizzle schema to your PostgreSQL database
2. Generate TypeScript types from Supabase

### 4. Seed Database (Optional)

Make sure to create a user in the Supabae Dahsboard
Populate the database with sample data:

```bash
npm run db:seed
```

### 5. Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

## Project Structure

```
mini-mitsuha/
├── app/
│   ├── components/       # Vue components
│   │   ├── member/       # Team member form components
│   │   └── navbar/       # Navigation components
│   ├── composables/      # Vue composables (auto-imported)
│   ├── layouts/          # Nuxt layouts
│   │   ├── default.vue   # Basic layout
│   │   └── dashboard.vue # Dashboard with sidebar
│   ├── middleware/       # Route middleware
│   ├── pages/            # File-based routing
│   │   ├── login.vue
│   │   ├── dashboard.vue
│   │   ├── patients/     # Patient pages
│   │   └── settings/     # Settings & team member pages
│   ├── plugins/          # Nuxt plugins
│   ├── stores/           # Pinia stores
│   └── utils/            # Utility functions
├── drizzle/
│   ├── schema/           # Database schema definitions
│   ├── seeds/            # Database seed scripts
│   └── seed.ts           # Main seed entry point
├── server/
│   ├── api/              # API endpoints (using Supabase)
│   │   ├── patient/      # Patient endpoints
│   │   └── profile/      # Profile/team member endpoints
│   └── middleware/       # Server middleware
├── shared/
│   └── types/            # Shared TypeScript types
├── nuxt.config.ts
├── drizzle.config.ts
└── package.json
```

## Database Schema

The minimal schema includes:

- **accounts** - Multi-tenant accounts
- **profiles** - User profiles (team members)
- **profile_locations** - Profile-location mapping
- **patients** - Patient records
- **locations** - Practice locations
- **states** - US states reference
- **referral_sources** - Patient referral sources

## Available Scripts

```bash
# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm run preview          # Preview production build

# Database
npm run db:push          # Push schema + generate types
npm run db:seed          # Seed database with sample data
npm run db:generate-types # Generate TypeScript types from Supabase

# Code Quality
npm run lint             # Run ESLint
npm run lint:fix         # Auto-fix ESLint issues
```

## Authentication Flow

1. **Login** (`/login`) - Email/password authentication
2. **Forgot Password** (`/forgot-password`) - Request password reset
3. **Setup Password** (`/setup-password`) - Set new password after invite/reset
4. **Confirm** (`/confirm`) - Auth callback handler

Protected routes redirect to `/login` if not authenticated.

## API Endpoints

All API endpoints use Supabase client for database operations:

### Patients

- `GET /api/patient` - List patients (paginated)
- `GET /api/patient/[id]` - Get patient details
- `GET /api/patient/query` - Search patients

### Profiles (Team Members)

- `GET /api/profile/[id]` - Get profile details
- `POST /api/profile` - Create new team member (with Supabase Auth invite)
- `PUT /api/profile/[id]` - Update profile
- `GET /api/profile/location-members` - Get members for a location
- `GET /api/profile/query` - Query profile by email

## Customization

### Adding New Pages

1. Create a new `.vue` file in `app/pages/`
2. The route is automatically generated based on file path
3. Use the `dashboard` layout for authenticated pages:

```vue
<script setup lang="ts">
definePageMeta({
  layout: "dashboard",
  middleware: "auth",
});
</script>
```

### Adding New API Endpoints

1. Create a new file in `server/api/`
2. Use Supabase client for database operations:

```typescript
import { serverSupabaseClient } from "#supabase/server";
import type { Database } from "~/shared/types/Database";

export default defineEventHandler(async (event) => {
  const client = await serverSupabaseClient<Database>(event);

  const { data, error } = await client.from("your_table").select("*");

  if (error) throw createError({ statusCode: 500, message: error.message });

  return data;
});
```

### Adding New Schema Tables

1. Create a new file in `drizzle/schema/`
2. Export the table from `drizzle/schema/index.ts`
3. Run `npm run db:push` to update the database

## License

MIT
