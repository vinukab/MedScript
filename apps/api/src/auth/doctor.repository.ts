import { Inject, Injectable } from "@nestjs/common";
import { and, eq, isNull } from "drizzle-orm";
import { doctor, type Database, type Doctor, type NewDoctor } from "@medscript/db";
import { DB } from "../db/db.module";

/** Data-access for the doctor table (ADR-3: repositories do SQL, services do rules). */
@Injectable()
export class DoctorRepository {
  constructor(@Inject(DB) private readonly db: Database) {}

  async create(values: NewDoctor): Promise<Doctor> {
    const [row] = await this.db.insert(doctor).values(values).returning();
    if (!row) throw new Error("Failed to create doctor");
    return row;
  }

  async findByEmail(email: string): Promise<Doctor | null> {
    const [row] = await this.db
      .select()
      .from(doctor)
      .where(and(eq(doctor.email, email), isNull(doctor.deletedAt)))
      .limit(1);
    return row ?? null;
  }

  async findById(id: number): Promise<Doctor | null> {
    const [row] = await this.db
      .select()
      .from(doctor)
      .where(and(eq(doctor.doctorId, id), isNull(doctor.deletedAt)))
      .limit(1);
    return row ?? null;
  }

  async markEmailVerified(id: number): Promise<void> {
    await this.db
      .update(doctor)
      .set({ emailVerifiedAt: new Date(), updatedAt: new Date() })
      .where(eq(doctor.doctorId, id));
  }
}
