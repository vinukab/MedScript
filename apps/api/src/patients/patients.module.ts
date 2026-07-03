import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { SubscriptionModule } from "../subscription/subscription.module";
import { PatientsController } from "./patients.controller";
import { PatientsService } from "./patients.service";
import { PatientRepository } from "./patient.repository";

@Module({
  imports: [AuthModule, SubscriptionModule],
  controllers: [PatientsController],
  providers: [PatientsService, PatientRepository],
  exports: [PatientsService, PatientRepository],
})
export class PatientsModule {}
