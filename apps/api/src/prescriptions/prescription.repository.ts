import { Inject, Injectable } from "@nestjs/common";
import { and, desc, eq, isNull, lt, sql, type SQL } from "drizzle-orm";
import {
  prescription,
  prescriptionItem,
  patient,
  type Database,
  type Prescription,
  type PrescriptionItem,
} from "@medscript/db";
import { DB } from "../db/db.module";

type PrescriptionStatus = Prescription["status"];

export interface PrescriptionSummaryRow extends Prescription {
  patientName: string;
  itemCount: number;
}

/**
 * Data-access for prescriptions (ADR-3). Scoped by doctorId (ADR-8), filters
 * deleted_at IS NULL (ADR-9). Business rules like immutability live in the
 * service; this layer only reads/writes.
 */
@Injectable()
export class PrescriptionRepository {
  constructor(@Inject(DB) private readonly db: Database) {}

  /** Insert the header and its items atomically. */
  async create(
    doctorId: number,
    patientId: number,
    diagnosis: string | null,
    items: Array<Omit<typeof prescriptionItem.$inferInsert, "prescriptionId" | "id">>,
  ): Promise<Prescription> {
    return this.db.transaction(async (tx) => {
      const [row] = await tx
        .insert(prescription)
        .values({ doctorId, patientId, diagnosis })
        .returning();
      if (!row) throw new Error("Failed to create prescription");
      if (items.length > 0) {
        await tx
          .insert(prescriptionItem)
          .values(items.map((i) => ({ ...i, prescriptionId: row.prescriptionId })));
      }
      return row;
    });
  }

  async findById(doctorId: number, prescriptionId: number): Promise<Prescription | null> {
    const [row] = await this.db
      .select()
      .from(prescription)
      .where(
        and(
          eq(prescription.prescriptionId, prescriptionId),
          eq(prescription.doctorId, doctorId),
          isNull(prescription.deletedAt),
        ),
      )
      .limit(1);
    return row ?? null;
  }

  async listItems(prescriptionId: number): Promise<PrescriptionItem[]> {
    return this.db
      .select()
      .from(prescriptionItem)
      .where(eq(prescriptionItem.prescriptionId, prescriptionId))
      .orderBy(prescriptionItem.createdAt);
  }

  /** Summaries with item counts (newest first); fetches limit+1 for paging. */
  async list(
    doctorId: number,
    opts: { patientId?: number; status?: PrescriptionStatus; cursor?: number; limit: number },
  ): Promise<PrescriptionSummaryRow[]> {
    const conditions: SQL[] = [
      eq(prescription.doctorId, doctorId),
      isNull(prescription.deletedAt),
    ];
    if (opts.patientId) conditions.push(eq(prescription.patientId, opts.patientId));
    if (opts.status) conditions.push(eq(prescription.status, opts.status));
    if (opts.cursor) conditions.push(lt(prescription.prescriptionId, opts.cursor));

    return this.db
      .select({
        prescriptionId: prescription.prescriptionId,
        doctorId: prescription.doctorId,
        patientId: prescription.patientId,
        diagnosis: prescription.diagnosis,
        status: prescription.status,
        issuedAt: prescription.issuedAt,
        createdAt: prescription.createdAt,
        updatedAt: prescription.updatedAt,
        deletedAt: prescription.deletedAt,
        patientName: patient.name,
        itemCount: sql<number>`count(${prescriptionItem.id})`.mapWith(Number),
      })
      .from(prescription)
      .innerJoin(patient, eq(patient.patientId, prescription.patientId))
      .leftJoin(
        prescriptionItem,
        eq(prescriptionItem.prescriptionId, prescription.prescriptionId),
      )
      .where(and(...conditions))
      .groupBy(prescription.prescriptionId, patient.name)
      .orderBy(desc(prescription.prescriptionId))
      .limit(opts.limit + 1);
  }

  async updateHeader(
    doctorId: number,
    prescriptionId: number,
    values: { diagnosis?: string | null },
  ): Promise<Prescription | null> {
    const [row] = await this.db
      .update(prescription)
      .set({ ...values, updatedAt: new Date() })
      .where(
        and(
          eq(prescription.prescriptionId, prescriptionId),
          eq(prescription.doctorId, doctorId),
          isNull(prescription.deletedAt),
        ),
      )
      .returning();
    return row ?? null;
  }

  async addItem(
    prescriptionId: number,
    values: Omit<typeof prescriptionItem.$inferInsert, "prescriptionId" | "id">,
  ): Promise<PrescriptionItem> {
    const [row] = await this.db
      .insert(prescriptionItem)
      .values({ ...values, prescriptionId })
      .returning();
    if (!row) throw new Error("Failed to add item");
    return row;
  }

  /** Draft items are not legal records yet, so removal is a hard delete. */
  async removeItem(prescriptionId: number, itemId: string): Promise<boolean> {
    const [row] = await this.db
      .delete(prescriptionItem)
      .where(
        and(
          eq(prescriptionItem.id, itemId),
          eq(prescriptionItem.prescriptionId, prescriptionId),
        ),
      )
      .returning({ id: prescriptionItem.id });
    return !!row;
  }

  async setStatus(
    doctorId: number,
    prescriptionId: number,
    status: PrescriptionStatus,
    issuedAt: Date | null,
  ): Promise<Prescription | null> {
    const values: { status: PrescriptionStatus; updatedAt: Date; issuedAt?: Date } = {
      status,
      updatedAt: new Date(),
    };
    if (issuedAt) values.issuedAt = issuedAt;
    const [row] = await this.db
      .update(prescription)
      .set(values)
      .where(
        and(
          eq(prescription.prescriptionId, prescriptionId),
          eq(prescription.doctorId, doctorId),
          isNull(prescription.deletedAt),
        ),
      )
      .returning();
    return row ?? null;
  }

  async softDelete(doctorId: number, prescriptionId: number): Promise<boolean> {
    const [row] = await this.db
      .update(prescription)
      .set({ deletedAt: new Date(), updatedAt: new Date() })
      .where(
        and(
          eq(prescription.prescriptionId, prescriptionId),
          eq(prescription.doctorId, doctorId),
          isNull(prescription.deletedAt),
        ),
      )
      .returning({ prescriptionId: prescription.prescriptionId });
    return !!row;
  }
}
