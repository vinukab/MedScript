CREATE TYPE "public"."interaction_severity" AS ENUM('minor', 'moderate', 'major');--> statement-breakpoint
CREATE TABLE "drug_ingredient" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"drug_id" integer NOT NULL,
	"ingredient" varchar(120) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "drug_interaction" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ingredient_a" varchar(120) NOT NULL,
	"ingredient_b" varchar(120) NOT NULL,
	"severity" "interaction_severity" NOT NULL,
	"mechanism" text,
	"advice" text
);
--> statement-breakpoint
CREATE TABLE "formulary_drug" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(160) NOT NULL,
	"generic_name" varchar(160) NOT NULL,
	"atc_code" varchar(16),
	"drug_class" varchar(120),
	"forms" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"strengths" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"indications" text,
	"cautions" text,
	"contraindications" text,
	"source" varchar(120) NOT NULL,
	"version" varchar(40) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "formulary_drug_name_unique" UNIQUE("name")
);
--> statement-breakpoint
ALTER TABLE "drug_ingredient" ADD CONSTRAINT "drug_ingredient_drug_id_formulary_drug_id_fk" FOREIGN KEY ("drug_id") REFERENCES "public"."formulary_drug"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_drug_ingredient" ON "drug_ingredient" USING btree ("drug_id","ingredient");--> statement-breakpoint
CREATE INDEX "idx_drug_ingredient_ingredient" ON "drug_ingredient" USING btree ("ingredient");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_drug_interaction_pair" ON "drug_interaction" USING btree ("ingredient_a","ingredient_b");--> statement-breakpoint
CREATE INDEX "idx_formulary_drug_generic" ON "formulary_drug" USING btree ("generic_name");--> statement-breakpoint
ALTER TABLE "prescription_item" ADD CONSTRAINT "prescription_item_formulary_drug_id_formulary_drug_id_fk" FOREIGN KEY ("formulary_drug_id") REFERENCES "public"."formulary_drug"("id") ON DELETE no action ON UPDATE no action;