import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import type { Request } from "express";
import { TokensService } from "./tokens.service";

export interface AuthenticatedDoctor {
  doctorId: number;
  email: string;
  role: "doctor" | "admin";
}

/** Verifies the Bearer access token and attaches the doctor to the request. */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly tokens: TokensService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      throw new UnauthorizedException("Missing bearer token");
    }
    try {
      const payload = this.tokens.verifyAccess(header.slice(7));
      (req as Request & { doctor?: AuthenticatedDoctor }).doctor = {
        doctorId: payload.sub,
        email: payload.email,
        role: payload.role,
      };
      return true;
    } catch {
      throw new UnauthorizedException("Invalid or expired token");
    }
  }
}
