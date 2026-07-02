import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { DoctorRepository } from "./doctor.repository";
import { SessionRepository } from "./session.repository";
import { TokensService } from "./tokens.service";
import { AuthGuard } from "./auth.guard";

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    DoctorRepository,
    SessionRepository,
    TokensService,
    AuthGuard,
  ],
})
export class AuthModule {}
