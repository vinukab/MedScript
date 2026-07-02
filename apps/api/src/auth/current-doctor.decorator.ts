import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import type { Request } from "express";
import type { AuthenticatedDoctor } from "./auth.guard";

/** Injects the authenticated doctor attached by AuthGuard. */
export const CurrentDoctor = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedDoctor => {
    const req = ctx
      .switchToHttp()
      .getRequest<Request & { doctor: AuthenticatedDoctor }>();
    return req.doctor;
  },
);
