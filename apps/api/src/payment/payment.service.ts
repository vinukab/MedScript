import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from "@nestjs/common";
import { createHash } from "node:crypto";
import type { PaymentTransaction } from "@medscript/db";
import type {
  ActivationFeeResponse,
  ActivationStatusResponse,
  CheckoutResponse,
} from "@medscript/contracts";
import { ENV, type Env } from "../config/env";
import { PaymentRepository } from "./payment.repository";

const md5Upper = (s: string) => createHash("md5").update(s).digest("hex").toUpperCase();

/** PayHere hash: md5( merchant_id + order_id + amount + currency + md5(secret) ). */
function payHereHash(
  merchantId: string,
  orderId: string,
  amount: string,
  currency: string,
  secret: string,
): string {
  const amountFormatted = parseFloat(amount).toFixed(2);
  return md5Upper(merchantId + orderId + amountFormatted + currency + md5Upper(secret));
}

function mapStatus(statusCode: string): PaymentTransaction["status"] {
  switch (statusCode) {
    case "2":
      return "success";
    case "-1":
      return "cancelled";
    case "-2":
    case "-3":
      return "failed";
    default:
      return "pending";
  }
}

/**
 * PayHere activation — ported from the prototype (same config, flow, and hashing).
 * Unconfigured (no merchant creds) → 503, so the app runs without payments.
 */
@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    private readonly repo: PaymentRepository,
    @Inject(ENV) private readonly env: Env,
  ) {}

  private creds(): { merchantId: string; secret: string } {
    if (!this.env.PAYHERE_MERCHANT_ID || !this.env.PAYHERE_MERCHANT_SECRET) {
      throw new ServiceUnavailableException("Payment is not configured");
    }
    return { merchantId: this.env.PAYHERE_MERCHANT_ID, secret: this.env.PAYHERE_MERCHANT_SECRET };
  }

  getFee(): ActivationFeeResponse {
    const amount = this.env.ACCOUNT_ACTIVATION_FEE;
    const currency = this.env.PAYHERE_CURRENCY;
    return {
      amount,
      currency,
      formatted: `${currency} ${parseFloat(amount).toLocaleString()}`,
    };
  }

  async initiateAccountActivation(doctorId: number): Promise<CheckoutResponse> {
    const { merchantId, secret } = this.creds();
    const d = await this.repo.getDoctor(doctorId);
    if (!d) throw new NotFoundException("Doctor not found");
    if (d.accountStatus === "active") {
      throw new BadRequestException("Account is already activated");
    }

    const amount = this.env.ACCOUNT_ACTIVATION_FEE;
    const currency = this.env.PAYHERE_CURRENCY;

    // Reuse a pending order if one exists, else create a new one.
    const pending = await this.repo.findPending(doctorId);
    let orderId: string;
    if (pending) {
      orderId = pending.orderId;
    } else {
      orderId = `ACT-${doctorId}-${Date.now()}`;
      await this.repo.createOrder({ orderId, doctorId, amount, currency });
    }

    const hash = payHereHash(merchantId, orderId, amount, currency, secret);
    const nameParts = d.name.trim().split(" ");
    const firstName = nameParts[0] || "Doctor";
    const lastName = nameParts.slice(1).join(" ") || "User";

    const checkout_data: Record<string, string> = {
      merchant_id: merchantId,
      return_url: `${this.env.FRONTEND_URL}/payment-success`,
      cancel_url: `${this.env.FRONTEND_URL}/payment-cancelled`,
      notify_url: `${this.env.BACKEND_URL}/payment/notify`,
      order_id: orderId,
      items: "MedScript Account Activation",
      currency,
      amount,
      first_name: firstName,
      last_name: lastName,
      email: d.email,
      phone: d.phoneNumber ?? "0000000000",
      address: d.hospitalOrClinicAddress ?? "N/A",
      city: "Colombo",
      country: "Sri Lanka",
      hash,
    };

    return {
      checkout_url:
        this.env.PAYHERE_MODE === "sandbox"
          ? "https://sandbox.payhere.lk/pay/checkout"
          : "https://www.payhere.lk/pay/checkout",
      checkout_data,
    };
  }

  /** PayHere server-to-server webhook. Verifies the signature, then activates. */
  async handleNotify(p: Record<string, string>): Promise<void> {
    let secret: string;
    try {
      ({ secret } = this.creds());
    } catch {
      return;
    }
    if (!p.merchant_id || !p.order_id || !p.md5sig) {
      this.logger.warn("Missing required PayHere notification fields");
      return;
    }

    const local = md5Upper(
      p.merchant_id +
        p.order_id +
        (p.payhere_amount ?? "") +
        (p.payhere_currency ?? "") +
        (p.status_code ?? "") +
        md5Upper(secret),
    );
    if (local !== p.md5sig.toUpperCase()) {
      this.logger.warn(`Invalid PayHere signature for order ${p.order_id}`);
      return;
    }

    const order = await this.repo.findByOrderId(p.order_id);
    if (!order) {
      this.logger.warn(`PayHere notify for unknown order ${p.order_id}`);
      return;
    }
    if (order.status === "success") return; // idempotent

    const status = mapStatus(p.status_code ?? "");
    await this.repo.updateStatus(p.order_id, {
      status,
      statusCode: p.status_code ? Number(p.status_code) : null,
      payherePaymentId: p.payment_id ?? null,
      paymentMethod: p.method ?? null,
      payhereResponse: p,
    });
    if (status === "success") {
      await this.repo.activateDoctor(order.doctorId);
      this.logger.log(`Account activated for doctor_id: ${order.doctorId}`);
    }
  }

  async getActivationStatus(doctorId: number): Promise<ActivationStatusResponse> {
    const d = await this.repo.getDoctor(doctorId);
    if (!d) throw new NotFoundException("Doctor not found");
    const t = await this.repo.latestForDoctor(doctorId);
    return {
      account_status: d.accountStatus,
      payment_completed_at: d.paymentCompletedAt ? d.paymentCompletedAt.toISOString() : null,
      transaction: t
        ? {
            order_id: t.orderId,
            amount: t.amount,
            currency: t.currency,
            status: t.status,
            payment_method: t.paymentMethod,
            created_at: t.createdAt.toISOString(),
            updated_at: t.updatedAt.toISOString(),
          }
        : null,
    };
  }
}
