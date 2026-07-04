import { Inject, Injectable } from "@nestjs/common";
import { and, desc, eq } from "drizzle-orm";
import {
  paymentTransaction,
  doctor,
  type Database,
  type Doctor,
  type PaymentTransaction,
} from "@medscript/db";
import { DB } from "../db/db.module";

@Injectable()
export class PaymentRepository {
  constructor(@Inject(DB) private readonly db: Database) {}

  async createOrder(values: {
    orderId: string;
    doctorId: number;
    amount: string;
    currency: string;
  }): Promise<void> {
    await this.db.insert(paymentTransaction).values({
      orderId: values.orderId,
      doctorId: values.doctorId,
      amount: values.amount,
      currency: values.currency,
      paymentType: "account_activation",
      status: "pending",
    });
  }

  /** Reuse an existing pending activation order rather than creating a new one. */
  async findPending(doctorId: number): Promise<PaymentTransaction | null> {
    const [row] = await this.db
      .select()
      .from(paymentTransaction)
      .where(
        and(
          eq(paymentTransaction.doctorId, doctorId),
          eq(paymentTransaction.status, "pending"),
          eq(paymentTransaction.paymentType, "account_activation"),
        ),
      )
      .orderBy(desc(paymentTransaction.createdAt))
      .limit(1);
    return row ?? null;
  }

  async findByOrderId(orderId: string): Promise<PaymentTransaction | null> {
    const [row] = await this.db
      .select()
      .from(paymentTransaction)
      .where(eq(paymentTransaction.orderId, orderId))
      .limit(1);
    return row ?? null;
  }

  async latestForDoctor(doctorId: number): Promise<PaymentTransaction | null> {
    const [row] = await this.db
      .select()
      .from(paymentTransaction)
      .where(
        and(
          eq(paymentTransaction.doctorId, doctorId),
          eq(paymentTransaction.paymentType, "account_activation"),
        ),
      )
      .orderBy(desc(paymentTransaction.createdAt))
      .limit(1);
    return row ?? null;
  }

  async updateStatus(
    orderId: string,
    values: {
      status: PaymentTransaction["status"];
      statusCode?: number | null;
      payherePaymentId?: string | null;
      paymentMethod?: string | null;
      payhereResponse?: unknown;
    },
  ): Promise<void> {
    await this.db
      .update(paymentTransaction)
      .set({ ...values, updatedAt: new Date() })
      .where(eq(paymentTransaction.orderId, orderId));
  }

  async activateDoctor(doctorId: number): Promise<void> {
    await this.db
      .update(doctor)
      .set({ accountStatus: "active", paymentCompletedAt: new Date(), updatedAt: new Date() })
      .where(eq(doctor.doctorId, doctorId));
  }

  async getDoctor(doctorId: number): Promise<Doctor | null> {
    const [row] = await this.db
      .select()
      .from(doctor)
      .where(eq(doctor.doctorId, doctorId))
      .limit(1);
    return row ?? null;
  }
}
