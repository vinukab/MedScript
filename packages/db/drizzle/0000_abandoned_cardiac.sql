CREATE TYPE "public"."account_status" AS ENUM('trialing', 'active', 'expired', 'suspended');--> statement-breakpoint
CREATE TYPE "public"."role" AS ENUM('doctor', 'admin');--> statement-breakpoint
CREATE TABLE "doctor" (
	"doctor_id" serial PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	"email" varchar(80) NOT NULL,
	"password_hash" text NOT NULL,
	"role" "role" DEFAULT 'doctor' NOT NULL,
	"medical_reg_no" varchar(50) NOT NULL,
	"qualification" varchar(50),
	"registration_council" varchar(100) DEFAULT 'SLMC',
	"hospital_or_clinic_name" varchar(120),
	"hospital_or_clinic_address" text,
	"hospital_or_clinic_phone" varchar(30),
	"phone_number" varchar(30),
	"account_status" "account_status" DEFAULT 'trialing' NOT NULL,
	"email_verified_at" timestamp with time zone,
	"trial_started_at" timestamp with time zone,
	"trial_ends_at" timestamp with time zone,
	"payment_completed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "doctor_email_unique" UNIQUE("email"),
	CONSTRAINT "doctor_medical_reg_no_unique" UNIQUE("medical_reg_no")
);
--> statement-breakpoint
CREATE TABLE "password_reset" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"doctor_id" integer NOT NULL,
	"token_hash" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session" (
	"session_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"doctor_id" integer NOT NULL,
	"refresh_token_hash" text NOT NULL,
	"user_agent" text,
	"ip" varchar(64),
	"expires_at" timestamp with time zone NOT NULL,
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "password_reset" ADD CONSTRAINT "password_reset_doctor_id_doctor_doctor_id_fk" FOREIGN KEY ("doctor_id") REFERENCES "public"."doctor"("doctor_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_doctor_id_doctor_doctor_id_fk" FOREIGN KEY ("doctor_id") REFERENCES "public"."doctor"("doctor_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_password_reset_doctor" ON "password_reset" USING btree ("doctor_id");--> statement-breakpoint
CREATE INDEX "idx_password_reset_token" ON "password_reset" USING btree ("token_hash");--> statement-breakpoint
CREATE INDEX "idx_session_doctor" ON "session" USING btree ("doctor_id");