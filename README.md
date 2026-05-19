# Mini-Mitsuha

A practice management system (PMS) built with Nuxt 4, Supabase, and Drizzle ORM. Includes patient management, allergy tracking, and an AI-powered medical assistant.

## Running the Project (Quick Start)

The database is pre-configured — use the `.env` values shared via email, then run:

```bash
npm install
NODE_TLS_REJECT_UNAUTHORIZED=0 npm run dev -- --port 3000
```

### Login Credentials

| Field | Value |
|-------|-------|
| Email | kadiyalashashank@gmail.com |
| Password | Shashank123@ |

## Features

### Core
- Authentication with Supabase (login, forgot password, setup password)
- Dashboard layout with sidebar navigation
- Patient list with search and pagination
- Patient detail page
- Team member management (list, add, edit)

### Allergy Management *(new)*
- Per-patient allergy records stored in a dedicated `patient_allergies` table
- Predefined catalog of 31 common allergies across 4 categories (medication, food, environmental, other)
- Custom allergy entry for allergies not in the catalog
- Severity tracking (mild / moderate / severe) with color-coded badges
- Reaction type and free-text notes per allergy
- Optional onset date
- Add and delete allergies from the patient detail page

### AI Medical Assistant *(new)*
- Powered by **Llama 3.3 70B** via Groq
- Accessible from every patient detail page
- Automatically loaded with the patient's name, DOB, gender, and known allergies as context
- Paste free-text medical history for instant structured analysis
- Ask follow-up questions (e.g. "Is this patient safe for penicillin?")
- Quick-prompt buttons for common clinical queries
- Flags allergy conflicts and contraindications based on the patient's record

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Nuxt 4 + Vue 3 Composition API |
| Language | TypeScript |
| Database | PostgreSQL via Supabase |
| ORM | Drizzle ORM |
| Auth | Supabase Auth |
| UI | Nuxt UI Pro + Tailwind CSS |
| State | Pinia |
| AI | Groq API (Llama 3.3 70B) |

## Prerequisites

- Node.js 18+
- [Supabase](https://supabase.com) project
- [Groq](https://console.groq.com) API key (free)

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

Create a `.env` file in the project root:

```env
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
DATABASE_URL=postgresql://postgres:your-password@db.your-project-ref.supabase.co:5432/postgres
GROQ_API_KEY=your-groq-api-key
```

### 3. Database setup

Generate the migration SQL and run it in the **Supabase SQL Editor**:

```bash
npx drizzle-kit generate --name init
```

This creates `supabase/0000_init.sql`. Copy its contents and run it in your Supabase project's SQL Editor. This creates all 9 tables:

| Table | Description |
|-------|-------------|
| `accounts` | Multi-tenant accounts |
| `profiles` | Team member profiles |
| `profile_locations` | Profile ↔ location mapping |
| `patients` | Patient records |
| `locations` | Practice locations |
| `states` | US states reference |
| `referral_source` | Referral source types |
| `allergy_catalog` | Predefined allergy reference list |
| `patient_allergies` | Per-patient allergy records |

### 4. Seed the allergy catalog

Run this in the Supabase SQL Editor to populate the allergy catalog:

```sql
INSERT INTO allergy_catalog (name, type) VALUES
('Penicillin', 'medication'), ('Amoxicillin', 'medication'),
('Sulfa drugs', 'medication'), ('Aspirin', 'medication'),
('Ibuprofen / NSAIDs', 'medication'), ('Codeine', 'medication'),
('Tetracycline', 'medication'), ('Erythromycin', 'medication'),
('Cephalosporins', 'medication'), ('Fluoroquinolones', 'medication'),
('Metronidazole', 'medication'), ('Peanuts', 'food'),
('Tree nuts', 'food'), ('Shellfish', 'food'), ('Fish', 'food'),
('Milk / Dairy', 'food'), ('Eggs', 'food'), ('Wheat / Gluten', 'food'),
('Soy', 'food'), ('Sesame', 'food'), ('Pollen (Grass)', 'environmental'),
('Pollen (Tree)', 'environmental'), ('Pollen (Weed)', 'environmental'),
('Dust mites', 'environmental'), ('Pet dander (Cat)', 'environmental'),
('Pet dander (Dog)', 'environmental'), ('Mold', 'environmental'),
('Latex', 'other'), ('Bee stings / Insect venom', 'other'),
('Contrast dye (Iodine)', 'other'), ('Nickel', 'other');
```

### 5. Create a user

In the Supabase dashboard go to **Authentication → Users → Add user** and create a user with an email and password.

### 6. Start the development server

```bash
NODE_TLS_REJECT_UNAUTHORIZED=0 npm run dev -- --port 3000
```

Open **http://localhost:3000** and log in with the user you created.

## Project Structure

```
mini-mitsuha/
├── app/
│   ├── components/
│   │   ├── member/               # Team member form
│   │   ├── navbar/               # Navigation
│   │   └── patient/
│   │       ├── AllergyForm.vue   # Add allergy form (catalog + custom)
│   │       └── AiChat.vue        # AI medical assistant chat
│   ├── pages/
│   │   ├── patients/
│   │   │   ├── index.vue         # Patient list with search
│   │   │   └── [id].vue          # Patient detail (info, AI chat, allergies)
│   │   └── settings/             # Team member management
│   └── stores/
├── drizzle/
│   ├── schema/
│   │   ├── allergyCategory.ts    # allergy_catalog table
│   │   ├── patientAllergy.ts     # patient_allergies table
│   │   └── ...                   # existing tables
│   └── seeds/
│       ├── data/allergyCatalog.json
│       └── allergyCategory.ts
├── server/
│   └── api/
│       ├── allergy-catalog/
│       │   └── index.get.ts      # GET /api/allergy-catalog
│       └── patient/
│           └── [id]/
│               ├── allergies/
│               │   ├── index.get.ts      # GET patient allergies
│               │   ├── index.post.ts     # POST add allergy
│               │   └── [allergyId].delete.ts  # DELETE allergy
│               └── ai-chat.post.ts       # POST AI assistant
└── supabase/
    └── 0000_init.sql             # Full schema migration
```

## API Endpoints

### Patients
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/patient` | List patients (paginated) |
| GET | `/api/patient/[id]` | Get patient details |
| GET | `/api/patient/query` | Search patients |

### Allergies *(new)*
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/allergy-catalog` | All predefined allergies grouped by type |
| GET | `/api/patient/[id]/allergies` | Patient's active allergies |
| POST | `/api/patient/[id]/allergies` | Add an allergy to a patient |
| DELETE | `/api/patient/[id]/allergies/[allergyId]` | Remove an allergy |

### AI Assistant *(new)*
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/patient/[id]/ai-chat` | Send message, get AI response with patient context |

### Profiles (Team Members)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/profile/[id]` | Get profile |
| POST | `/api/profile` | Create team member |
| PUT | `/api/profile/[id]` | Update profile |

## Available Scripts

```bash
npm run dev              # Start dev server
npm run build            # Build for production
npm run db:push          # Push schema to DB + generate types
npm run db:seed          # Seed database
npm run db:generate-types # Regenerate TypeScript types from Supabase
npm run lint             # Run ESLint
npm run test             # Run unit tests
npm run test:e2e         # Run end-to-end tests
```

## License

MIT
