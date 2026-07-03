CREATE TYPE "public"."prescription_status" AS ENUM('draft', 'issued', 'cancelled');--> statement-breakpoint
CREATE TABLE "prescription" (
	"prescription_id" serial PRIMARY KEY NOT NULL,
	"doctor_id" integer NOT NULL,
	"patient_id" integer NOT NULL,
	"diagnosis" text,
	"status" "prescription_status" DEFAULT 'draft' NOT NULL,
	"issued_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "prescription_item" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"prescription_id" integer NOT NULL,
	"formulary_drug_id" integer,
	"free_text_drug" varchar(200),
	"dose" varchar(50),
	"dose_unit" varchar(30),
	"frequency" varchar(50),
	"route" varchar(50),
	"duration" varchar(50),
	"instructions" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "prescription" ADD CONSTRAINT "prescription_doctor_id_doctor_doctor_id_fk" FOREIGN KEY ("doctor_id") REFERENCES "public"."doctor"("doctor_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "prescription" ADD CONSTRAINT "prescription_patient_id_patient_patient_id_fk" FOREIGN KEY ("patient_id") REFERENCES "public"."patient"("patient_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "prescription_item" ADD CONSTRAINT "prescription_item_prescription_id_prescription_prescription_id_fk" FOREIGN KEY ("prescription_id") REFERENCES "public"."prescription"("prescription_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_prescription_doctor" ON "prescription" USING btree ("doctor_id");--> statement-breakpoint
CREATE INDEX "idx_prescription_patient" ON "prescription" USING btree ("patient_id");--> statement-breakpoint
CREATE INDEX "idx_prescription_item_prescription" ON "prescription_item" USING btree ("prescription_id");