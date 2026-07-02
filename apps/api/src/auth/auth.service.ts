import {
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { randomUUID } from "node:crypto";
import type {
  AuthTokenResponse,
  LoginInput,
  MeResponse,
  SignupInput,
} from "@medscript/contracts";
import type { Doctor } from "@medscript/db";
import { ENV, type Env } from "../config/env";
import { DoctorRepository } from "./doctor.repository";
import { SessionRepository } from "./session.repository";
import { TokensService } from "./tokens.service";
import { hashPassword, verifyPassword } from "./hashing";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Auth business rules (ADR-3). Web concerns (cookies) stay in the controller. */
@Injectable()
export class AuthService {
  constructor(
    private readonly doctors: DoctorRepository,
    private readonly sessions: SessionRepository,
    private readonly tokens: TokensService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  async signup(
    input: SignupInput,
  ): Promise<{ response: AuthTokenResponse; refreshToken: string }> {
    const passwordHash = await hashPassword(input.password);
    const now = new Date();
    const trialEndsAt = new Date(now.getTime() + this.env.TRIAL_DAYS * DAY_MS);

    let doctor: Doctor;
    try {
      doctor = await this.doctors.create({
        name: input.name,
        email: input.email.toLowerCase(),
        passwordHash,
        medicalRegNo: input.medicalRegNo,
        qualification: input.qualification ?? null,
        phoneNumber: input.phoneNumber ?? null,
        hospitalOrClinicName: input.clinicName ?? null,
        hospitalOrClinicAddress: input.clinicAddress ?? null,
        accountStatus: "trialing",
        trialStartedAt: now,
        trialEndsAt,
      });
    } catch (err) {
      throw this.mapUniqueViolation(err);
    }

    return this.issueSession(doctor);
  }

  async login(
    input: LoginInput,
  ): Promise<{ response: AuthTokenResponse; refreshToken: string }> {
    const doctor = await this.doctors.findByEmail(input.email.toLowerCase());
    // Same error whether the email is unknown or the password is wrong.
    if (!doctor) throw new UnauthorizedException("Invalid credentials");

    const ok = await verifyPassword(doctor.passwordHash, input.password);
    if (!ok) throw new UnauthorizedException("Invalid credentials");

    return this.issueSession(doctor);
  }

  /** Rotate the refresh token and mint a fresh access token (ADR-5). */
  async rotate(
    presentedToken: string | undefined,
  ): Promise<{ token: string; refreshToken: string }> {
    if (!presentedToken) throw new UnauthorizedException("Refresh token missing");

    let payload;
    try {
      payload = this.tokens.verifyRefresh(presentedToken);
    } catch {
      throw new UnauthorizedException("Invalid refresh token");
    }

    const existing = await this.sessions.findById(payload.sid);
    if (!existing || existing.revokedAt || existing.expiresAt <= new Date()) {
      throw new UnauthorizedException("Session expired");
    }

    // Presented token must match the stored hash; a mismatch means an old
    // (already-rotated) token was replayed — revoke the session defensively.
    if (existing.refreshTokenHash !== this.tokens.hashToken(presentedToken)) {
      await this.sessions.revoke(payload.sid);
      throw new UnauthorizedException("Refresh token reuse detected");
    }

    const doctor = await this.doctors.findById(payload.sub);
    if (!doctor) throw new UnauthorizedException("Doctor not found");

    const refreshToken = this.tokens.signRefresh({
      doctorId: doctor.doctorId,
      sessionId: payload.sid,
    });
    await this.sessions.updateHash(payload.sid, this.tokens.hashToken(refreshToken));

    const token = this.tokens.signAccess({
      doctorId: doctor.doctorId,
      email: doctor.email,
      role: doctor.role,
    });
    return { token, refreshToken };
  }

  async logout(presentedToken: string | undefined): Promise<void> {
    if (!presentedToken) return;
    try {
      const payload = this.tokens.verifyRefresh(presentedToken);
      await this.sessions.revoke(payload.sid);
    } catch {
      // Already-invalid token: nothing to revoke.
    }
  }

  async me(doctorId: number): Promise<MeResponse> {
    const d = await this.doctors.findById(doctorId);
    if (!d) throw new UnauthorizedException("Doctor not found");
    return {
      doctorId: d.doctorId,
      name: d.name,
      email: d.email,
      role: d.role,
      accountStatus: d.accountStatus,
      trialEndsAt: d.trialEndsAt ? d.trialEndsAt.toISOString() : null,
    };
  }

  private async issueSession(
    doctor: Doctor,
  ): Promise<{ response: AuthTokenResponse; refreshToken: string }> {
    const sessionId = randomUUID();
    const refreshToken = this.tokens.signRefresh({
      doctorId: doctor.doctorId,
      sessionId,
    });
    await this.sessions.create({
      sessionId,
      doctorId: doctor.doctorId,
      refreshTokenHash: this.tokens.hashToken(refreshToken),
      expiresAt: new Date(Date.now() + this.env.REFRESH_TOKEN_TTL_DAYS * DAY_MS),
    });

    const token = this.tokens.signAccess({
      doctorId: doctor.doctorId,
      email: doctor.email,
      role: doctor.role,
    });
    return { response: { token, doctorId: doctor.doctorId }, refreshToken };
  }

  private mapUniqueViolation(err: unknown): Error {
    const e = err as { code?: string; constraint_name?: string };
    if (e?.code === "23505") {
      const c = e.constraint_name ?? "";
      if (c.includes("email")) return new ConflictException("Email already registered");
      if (c.includes("medical_reg_no")) {
        return new ConflictException("Medical registration number already registered");
      }
      return new ConflictException("Account already exists");
    }
    return err as Error;
  }
}
