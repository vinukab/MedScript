CREATE TYPE "public"."allergy_severity" AS ENUM('mild', 'moderate', 'severe');--> statement-breakpoint
CREATE TYPE "public"."condition_status" AS ENUM('active', 'resolved');--> statement-breakpoint
CREATE TYPE "public"."sex" AS ENUM('male', 'female', 'other');--> statement-breakpoint
CREATE TABLE "audit_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_doctor_id" integer,
	"action" varchar(60) NOT NULL,
	"entity" varchar(60) NOT NULL,
	"entity_id" varchar(64),
	"before" jsonb,
	"after" jsonb,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "patient" (
	"patient_id" serial PRIMARY KEY NOT NULL,
	"doctor_id" integer NOT NULL,
	"name" varchar(120) NOT NULL,
	"phone" varchar(30),
	"dob" date,
	"sex" "sex",
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "patient_allergy" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"patient_id" integer NOT NULL,
	"substance" varchar(120) NOT NULL,
	"reaction" varchar(200),
	"severity" "allergy_severity",
	"noted_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "patient_condition" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"patient_id" integer NOT NULL,
	"condition" varchar(160) NOT NULL,
	"status" "condition_status" DEFAULT 'active' NOT NULL,
	"noted_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_actor_doctor_id_doctor_doctor_id_fk" FOREIGN KEY ("actor_doctor_id") REFERENCES "public"."doctor"("doctor_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "patient" ADD CONSTRAINT "patient_doctor_id_doctor_doctor_id_fk" FOREIGN KEY ("doctor_id") REFERENCES "public"."doctor"("doctor_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "patient_allergy" ADD CONSTRAINT "patient_allergy_patient_id_patient_patient_id_fk" FOREIGN KEY ("patient_id") REFERENCES "public"."patient"("patient_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "patient_condition" ADD CONSTRAINT "patient_condition_patient_id_patient_patient_id_fk" FOREIGN KEY ("patient_id") REFERENCES "public"."patient"("patient_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_audit_entity" ON "audit_log" USING btree ("entity","entity_id");--> statement-breakpoint
CREATE INDEX "idx_audit_actor" ON "audit_log" USING btree ("actor_doctor_id");--> statement-breakpoint
CREATE INDEX "idx_patient_doctor" ON "patient" USING btree ("doctor_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_patient_doctor_phone" ON "patient" USING btree ("doctor_id","phone") WHERE "patient"."deleted_at" is null and "patient"."phone" is not null;--> statement-breakpoint
CREATE INDEX "idx_patient_allergy_patient" ON "patient_allergy" USING btree ("patient_id");--> statement-breakpoint
CREATE INDEX "idx_patient_condition_patient" ON "patient_condition" USING btree ("patient_id");