import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { DoctorRepository } from "./doctor.repository";
import { SessionRepository } from "./session.repository";
import { EmailVerificationRepository } from "./verification.repository";
import { TokensService } from "./tokens.service";
import { AuthGuard } from "./auth.guard";

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    DoctorRepository,
    SessionRepository,
    EmailVerificationRepository,
    TokensService,
    AuthGuard,
  ],
  // Exported so other modules (e.g. subscription) can reuse AuthGuard.
  exports: [AuthGuard, TokensService],
})
export class AuthModule {}
