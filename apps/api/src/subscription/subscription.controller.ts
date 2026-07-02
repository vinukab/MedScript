import { Controller, Get, UseGuards } from "@nestjs/common";
import type { SubscriptionStatus } from "@medscript/contracts";
import { AuthGuard } from "../auth/auth.guard";
import { CurrentDoctor } from "../auth/current-doctor.decorator";
import type { AuthenticatedDoctor } from "../auth/auth.guard";
import { SubscriptionService } from "./subscription.service";

@UseGuards(AuthGuard)
@Controller("subscription")
export class SubscriptionController {
  constructor(private readonly subscription: SubscriptionService) {}

  /** Powers the trial banner; always readable so the client knows when to pay. */
  @Get("status")
  status(
    @CurrentDoctor() doctor: AuthenticatedDoctor,
  ): Promise<SubscriptionStatus> {
    return this.subscription.getStatus(doctor.doctorId);
  }
}
