import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Request } from "express";
import type { AuthenticatedDoctor } from "../auth/auth.guard";
import { SubscriptionService } from "./subscription.service";
import { evaluateAccess } from "./subscription.access";
import { READ_ONLY_KEY } from "./read-only.decorator";

/**
 * Enforces the trial/subscription rules (ADR-20). Runs after AuthGuard, which
 * attaches req.doctor. Expired accounts get read-only access; write attempts
 * return 402 Payment Required so the client can route to activation.
 */
@Injectable()
export class SubscriptionGuard implements CanActivate {
  constructor(
    private readonly subscription: SubscriptionService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx
      .switchToHttp()
      .getRequest<Request & { doctor?: AuthenticatedDoctor }>();
    const doctorId = req.doctor?.doctorId;
    if (!doctorId) throw new UnauthorizedException("Not authenticated");

    const isReadOnly =
      this.reflector.getAllAndOverride<boolean>(READ_ONLY_KEY, [
        ctx.getHandler(),
        ctx.getClass(),
      ]) ?? false;

    const input = await this.subscription.getInput(doctorId);
    if (!input) throw new UnauthorizedException("Doctor not found");

    const decision = evaluateAccess(input, new Date(), isReadOnly);
    if (decision.allowed) return true;

    if (decision.reason === "suspended") {
      throw new ForbiddenException("Account suspended");
    }

    throw new HttpException(
      {
        code: "trial_expired",
        message: "Your free trial has ended. Activate your account to continue.",
        trialEndsAt: input.trialEndsAt ? input.trialEndsAt.toISOString() : null,
      },
      HttpStatus.PAYMENT_REQUIRED,
    );
  }
}
