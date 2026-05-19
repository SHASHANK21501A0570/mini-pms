CREATE TABLE "accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"status" text NOT NULL,
	"responsible_party_id" uuid,
	"responsible_party_full_name" text,
	"primary_location_id" integer
);
--> statement-breakpoint
CREATE TABLE "allergy_catalog" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"type" text NOT NULL,
	"is_active" boolean DEFAULT true
);
--> statement-breakpoint
CREATE TABLE "locations" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"abbreviated_name" text,
	"state" text,
	"address" text,
	"phone" text,
	"fax" text,
	"is_active" boolean DEFAULT true,
	"tax_id" text,
	"billing_entity_npi" text,
	"billing_entity_license" text,
	"timezone" text DEFAULT 'America/Chicago',
	"profile_id" uuid,
	"chairs" integer DEFAULT 12,
	"google_review_url" text
);
--> statement-breakpoint
CREATE TABLE "patients" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now(),
	"created_at" timestamp with time zone DEFAULT now(),
	"first_name" text,
	"middle_initial" text,
	"last_name" text,
	"suffix" text,
	"preferred_name" text,
	"full_name" text GENERATED ALWAYS AS (last_name || ', ' || first_name || ' ' || middle_initial) STORED,
	"date_of_birth" date,
	"gender" text,
	"is_active" boolean DEFAULT true,
	"is_patient" boolean DEFAULT true,
	"is_responsible_party" boolean DEFAULT false,
	"account_id" uuid,
	"opt_out_all" boolean DEFAULT false,
	"use_account_address" text,
	"street_address" text,
	"address2" text,
	"city" text,
	"state" text,
	"zip" text,
	"phone_numbers" json,
	"emails" json,
	"primary_location_id" integer,
	"referral_categories" text,
	"notes" text,
	"ssn" text,
	"walk_in_only" boolean DEFAULT false NOT NULL,
	"walk_in_appointments_completed" integer DEFAULT 0 NOT NULL,
	"walk_in_policy_start_date" timestamp with time zone,
	"walk_in_policy_end_date" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "patient_allergies" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"patient_id" uuid NOT NULL,
	"name" text NOT NULL,
	"type" text,
	"severity" text,
	"reaction" text,
	"notes" text,
	"status" text DEFAULT 'active',
	"onset_date" date,
	"created_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"id" uuid PRIMARY KEY NOT NULL,
	"updated_at" timestamp with time zone,
	"created_at" timestamp with time zone,
	"username" text,
	"email" text,
	"full_name" text,
	"avatar_url" text,
	"first_name" text,
	"last_name" text,
	"middle_initial" text,
	"suffix" text,
	"preferred_name" text,
	"phone_number" text,
	"job_type" text,
	"is_provider" boolean,
	"is_active" boolean,
	"license_number" text,
	"dea_number" text,
	"specialty_taxonomy" text,
	"separation_reason" text,
	"separation_date" date,
	"separation_notes" text,
	"separated_at" timestamp with time zone,
	"separated_by" uuid
);
--> statement-breakpoint
CREATE TABLE "profile_locations" (
	"profile_id" uuid NOT NULL,
	"location_id" serial NOT NULL,
	"display_order" integer DEFAULT 0,
	"security_roles" varchar(128)[],
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "profile_locations_profile_id_location_id_pk" PRIMARY KEY("profile_id","location_id")
);
--> statement-breakpoint
CREATE TABLE "referral_source" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"is_active" boolean DEFAULT true
);
--> statement-breakpoint
CREATE TABLE "states" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"code" varchar(2) NOT NULL,
	CONSTRAINT "states_name_unique" UNIQUE("name"),
	CONSTRAINT "states_code_unique" UNIQUE("code")
);
--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_primary_location_id_locations_id_fk" FOREIGN KEY ("primary_location_id") REFERENCES "public"."locations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "locations" ADD CONSTRAINT "locations_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "patients" ADD CONSTRAINT "patients_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "patients" ADD CONSTRAINT "patients_primary_location_id_locations_id_fk" FOREIGN KEY ("primary_location_id") REFERENCES "public"."locations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "patient_allergies" ADD CONSTRAINT "patient_allergies_patient_id_patients_id_fk" FOREIGN KEY ("patient_id") REFERENCES "public"."patients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profile_locations" ADD CONSTRAINT "profile_locations_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profile_locations" ADD CONSTRAINT "profile_locations_location_id_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;