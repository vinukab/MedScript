-- Rework payment_transaction to match the prototype schema. The table is empty
-- (no payments have run), so a clean drop-and-recreate is safe and avoids the
-- enum-default dependency issue when altering the status type in place.
DROP TABLE IF EXISTS "payment_transaction" CASCADE;--> statement-breakpoint
DROP TYPE IF EXISTS "payment_status";--> statement-breakpoint
CREATE TYPE "public"."payment_status" AS ENUM('pending', 'success', 'failed', 'cancelled');--> statement-breakpoint
CREATE TABLE "payment_transaction" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" varchar(100) NOT NULL,
	"doctor_id" integer NOT NULL,
	"amount" numeric(10, 2) NOT NULL,
	"currency" varchar(3) DEFAULT 'LKR' NOT NULL,
	"payment_type" varchar(50) DEFAULT 'account_activation' NOT NULL,
	"status" "payment_status" DEFAULT 'pending' NOT NULL,
	"status_code" integer,
	"payhere_payment_id" varchar(100),
	"payment_method" varchar(50),
	"payhere_response" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "payment_transaction_order_id_unique" UNIQUE("order_id")
);
--> statement-breakpoint
ALTER TABLE "payment_transaction" ADD CONSTRAINT "payment_transaction_doctor_id_doctor_doctor_id_fk" FOREIGN KEY ("doctor_id") REFERENCES "public"."doctor"("doctor_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_payment_doctor" ON "payment_transaction" USING btree ("doctor_id");--> statement-breakpoint
CREATE INDEX "idx_payment_status" ON "payment_transaction" USING btree ("status");
