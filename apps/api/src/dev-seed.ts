// Dev-only: wipe all doctor-owned data and seed one admin + one doctor for
// manual testing. Keeps the formulary catalog intact. Run: pnpm run seed:dev
// DO NOT run against production.
import "dotenv/config";
import { sql } from "drizzle-orm";
import { createDb, doctor } from "@medscript/db";
import { hashPassword } from "./auth/hashing";

const DAY_MS = 24 * 60 * 60 * 1000;

const ADMIN = { email: "admin@medscript.lk", password: "Admin@12345" };
const DOCTOR = { email: "doctor@medscript.lk", password: "Doctor@12345" };

async function main(): Promise<void> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const db = createDb(url);

  // CASCADE clears everything referencing doctor (patients, prescriptions,
  // sessions, audit, …); RESTART IDENTITY resets the id sequences. The formulary
  // tables don't reference doctor, so they're untouched.
  await db.execute(sql`TRUNCATE TABLE doctor RESTART IDENTITY CASCADE`);

  const now = new Date();
  const [adminHash, doctorHash] = await Promise.all([
    hashPassword(ADMIN.password),
    hashPassword(DOCTOR.password),
  ]);

  await db.insert(doctor).values([
    {
      name: "Admin",
      email: ADMIN.email,
      passwordHash: adminHash,
      role: "admin",
      medicalRegNo: "SLMC-ADMIN",
      accountStatus: "active",
      emailVerifiedAt: now,
    },
    {
      name: "Dr. Test Doctor",
      email: DOCTOR.email,
      passwordHash: doctorHash,
      role: "doctor",
      medicalRegNo: "SLMC-0001",
      qualification: "MBBS, MD",
      hospitalOrClinicName: "Test Medical Centre",
      hospitalOrClinicAddress: "123 Galle Road, Colombo 03",
      hospitalOrClinicPhone: "0112345678",
      phoneNumber: "0771234567",
      accountStatus: "trialing",
      trialStartedAt: now,
      trialEndsAt: new Date(now.getTime() + 7 * DAY_MS),
      emailVerifiedAt: now,
    },
  ]);

  console.log("Database cleaned (doctors + all doctor-owned data). Seeded:");
  console.log(`  admin  → ${ADMIN.email} / ${ADMIN.password}   (role: admin, active)`);
  console.log(`  doctor → ${DOCTOR.email} / ${DOCTOR.password}  (role: doctor, 7-day trial)`);
  await db.$client.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
