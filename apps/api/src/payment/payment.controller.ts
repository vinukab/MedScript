import { Body, Controller, Get, HttpCode, Post, UseGuards } from "@nestjs/common";
import { AuthGuard } from "../auth/auth.guard";
import { CurrentDoctor } from "../auth/current-doctor.decorator";
import type { AuthenticatedDoctor } from "../auth/auth.guard";
import { PaymentService } from "./payment.service";

@Controller("payment")
export class PaymentController {
  constructor(private readonly payment: PaymentService) {}

  /** Public — activation fee details. */
  @Get("activation-fee")
  fee() {
    return this.payment.getFee();
  }

  /** Protected — create/reuse an order and return PayHere checkout data. */
  @UseGuards(AuthGuard)
  @Post("activate-account")
  activate(@CurrentDoctor() doctor: AuthenticatedDoctor) {
    return this.payment.initiateAccountActivation(doctor.doctorId);
  }

  /** Public — PayHere server-to-server webhook (form-urlencoded). Always 200. */
  @Post("notify")
  @HttpCode(200)
  async notify(@Body() body: Record<string, string>): Promise<string> {
    await this.payment.handleNotify(body);
    return "OK";
  }

  /** Protected — current activation status + latest transaction. */
  @UseGuards(AuthGuard)
  @Get("activation-status")
  status(@CurrentDoctor() doctor: AuthenticatedDoctor) {
    return this.payment.getActivationStatus(doctor.doctorId);
  }
}
