import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { SubscriptionModule } from "../subscription/subscription.module";
import { PatientsModule } from "../patients/patients.module";
import { PrescriptionsController } from "./prescriptions.controller";
import { PrescriptionsService } from "./prescriptions.service";
import { PrescriptionRepository } from "./prescription.repository";

@Module({
  // PatientsModule exports PatientRepository, used to verify patient ownership.
  imports: [AuthModule, SubscriptionModule, PatientsModule],
  controllers: [PrescriptionsController],
  providers: [PrescriptionsService, PrescriptionRepository],
  exports: [PrescriptionsService, PrescriptionRepository],
})
export class PrescriptionsModule {}
