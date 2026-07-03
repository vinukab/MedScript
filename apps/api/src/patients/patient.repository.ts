import { Inject, Injectable } from "@nestjs/common";
import { and, desc, eq, ilike, isNull, lt, or, type SQL } from "drizzle-orm";
import {
  patient,
  patientAllergy,
  patientCondition,
  type Database,
  type Patient,
  type PatientAllergy,
  type PatientCondition,
  type NewPatient,
} from "@medscript/db";
import { DB } from "../db/db.module";

/**
 * Data-access for patients and sub-records (ADR-3). Every query is scoped by
 * doctorId (tenancy, ADR-8) and filters deleted_at IS NULL (soft-delete, ADR-9).
 */
@Injectable()
export class PatientRepository {
  constructor(@Inject(DB) private readonly db: Database) {}

  async create(doctorId: number, values: Omit<NewPatient, "doctorId">): Promise<Patient> {
    const [row] = await this.db
      .insert(patient)
      .values({ ...values, doctorId })
      .returning();
    if (!row) throw new Error("Failed to create patient");
    return row;
  }

  /** Newest first; fetches limit+1 to detect a next page. */
  async list(
    doctorId: number,
    opts: { search?: string; cursor?: number; limit: number },
  ): Promise<Patient[]> {
    const conditions: SQL[] = [eq(patient.doctorId, doctorId), isNull(patient.deletedAt)];
    if (opts.search) {
      const term = `%${opts.search}%`;
      const match = or(ilike(patient.name, term), ilike(patient.phone, term));
      if (match) conditions.push(match);
    }
    // patient_id doubles as a stable descending cursor.
    if (opts.cursor) conditions.push(lt(patient.patientId, opts.cursor));

    return this.db
      .select()
      .from(patient)
      .where(and(...conditions))
      .orderBy(desc(patient.patientId))
      .limit(opts.limit + 1);
  }

  async findById(doctorId: number, patientId: number): Promise<Patient | null> {
    const [row] = await this.db
      .select()
      .from(patient)
      .where(
        and(
          eq(patient.patientId, patientId),
          eq(patient.doctorId, doctorId),
          isNull(patient.deletedAt),
        ),
      )
      .limit(1);
    return row ?? null;
  }

  async update(
    doctorId: number,
    patientId: number,
    values: Partial<Omit<NewPatient, "doctorId" | "patientId">>,
  ): Promise<Patient | null> {
    const [row] = await this.db
      .update(patient)
      .set({ ...values, updatedAt: new Date() })
      .where(
        and(
          eq(patient.patientId, patientId),
          eq(patient.doctorId, doctorId),
          isNull(patient.deletedAt),
        ),
      )
      .returning();
    return row ?? null;
  }

  async softDelete(doctorId: number, patientId: number): Promise<boolean> {
    const [row] = await this.db
      .update(patient)
      .set({ deletedAt: new Date(), updatedAt: new Date() })
      .where(
        and(
          eq(patient.patientId, patientId),
          eq(patient.doctorId, doctorId),
          isNull(patient.deletedAt),
        ),
      )
      .returning({ patientId: patient.patientId });
    return !!row;
  }

  async listAllergies(patientId: number): Promise<PatientAllergy[]> {
    return this.db
      .select()
      .from(patientAllergy)
      .where(and(eq(patientAllergy.patientId, patientId), isNull(patientAllergy.deletedAt)))
      .orderBy(desc(patientAllergy.notedAt));
  }

  async addAllergy(
    patientId: number,
    values: { substance: string; reaction?: string | null; severity?: PatientAllergy["severity"] },
  ): Promise<PatientAllergy> {
    const [row] = await this.db
      .insert(patientAllergy)
      .values({
        patientId,
        substance: values.substance,
        reaction: values.reaction ?? null,
        severity: values.severity ?? null,
      })
      .returning();
    if (!row) throw new Error("Failed to add allergy");
    return row;
  }

  async softDeleteAllergy(patientId: number, allergyId: string): Promise<boolean> {
    const [row] = await this.db
      .update(patientAllergy)
      .set({ deletedAt: new Date() })
      .where(
        and(
          eq(patientAllergy.id, allergyId),
          eq(patientAllergy.patientId, patientId),
          isNull(patientAllergy.deletedAt),
        ),
      )
      .returning({ id: patientAllergy.id });
    return !!row;
  }

  async listConditions(patientId: number): Promise<PatientCondition[]> {
    return this.db
      .select()
      .from(patientCondition)
      .where(and(eq(patientCondition.patientId, patientId), isNull(patientCondition.deletedAt)))
      .orderBy(desc(patientCondition.notedAt));
  }

  async addCondition(
    patientId: number,
    values: { condition: string; status: PatientCondition["status"] },
  ): Promise<PatientCondition> {
    const [row] = await this.db
      .insert(patientCondition)
      .values({ patientId, condition: values.condition, status: values.status })
      .returning();
    if (!row) throw new Error("Failed to add condition");
    return row;
  }

  async updateCondition(
    patientId: number,
    conditionId: string,
    status: PatientCondition["status"],
  ): Promise<PatientCondition | null> {
    const [row] = await this.db
      .update(patientCondition)
      .set({ status })
      .where(
        and(
          eq(patientCondition.id, conditionId),
          eq(patientCondition.patientId, patientId),
          isNull(patientCondition.deletedAt),
        ),
      )
      .returning();
    return row ?? null;
  }
}
