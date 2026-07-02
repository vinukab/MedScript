import { Inject, Injectable } from "@nestjs/common";
import jwt from "jsonwebtoken";
import { createHash } from "node:crypto";
import { ENV, type Env } from "../config/env";
import type { Role } from "@medscript/contracts";

export interface AccessPayload {
  sub: number;
  email: string;
  role: Role;
  type: "access";
}

export interface RefreshPayload {
  sub: number;
  sid: string;
  type: "refresh";
}

/**
 * Signs/verifies access + refresh JWTs with SEPARATE secrets and a `type` claim
 * (ADR-5), so an access token can never be used as a refresh token or vice versa.
 */
@Injectable()
export class TokensService {
  constructor(@Inject(ENV) private readonly env: Env) {}

  signAccess(p: { doctorId: number; email: string; role: Role }): string {
    return jwt.sign(
      { email: p.email, role: p.role, type: "access" },
      this.env.JWT_ACCESS_SECRET,
      {
        subject: String(p.doctorId),
        expiresIn: this.env.ACCESS_TOKEN_TTL as jwt.SignOptions["expiresIn"],
      },
    );
  }

  signRefresh(p: { doctorId: number; sessionId: string }): string {
    return jwt.sign(
      { sid: p.sessionId, type: "refresh" },
      this.env.JWT_REFRESH_SECRET,
      {
        subject: String(p.doctorId),
        expiresIn: `${this.env.REFRESH_TOKEN_TTL_DAYS}d` as jwt.SignOptions["expiresIn"],
      },
    );
  }

  verifyAccess(token: string): AccessPayload {
    const d = jwt.verify(token, this.env.JWT_ACCESS_SECRET) as jwt.JwtPayload;
    return { sub: Number(d.sub), email: d.email as string, role: d.role as Role, type: "access" };
  }

  verifyRefresh(token: string): RefreshPayload {
    const d = jwt.verify(token, this.env.JWT_REFRESH_SECRET) as jwt.JwtPayload;
    return { sub: Number(d.sub), sid: d.sid as string, type: "refresh" };
  }

  /** Only a hash of the refresh token is stored server-side (ADR-5). */
  hashToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }
}
