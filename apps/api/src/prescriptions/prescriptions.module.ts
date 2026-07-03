import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { SubscriptionModule } from "../subscription/subscription.module";
import { PatientsModule } from "../patients/patients.module";
import { FormularyModule } from "../formulary/formulary.module";
import { PrescriptionsController } from "./prescriptions.controller";
import { PrescriptionsService } from "./prescriptions.service";
import { PrescriptionRepository } from "./prescription.repository";

@Module({
  // PatientsModule → PatientRepository (ownership + allergies); FormularyModule →
  // FORMULARY_PROVIDER (ingredients + interactions for the safety engine).
  imports: [AuthModule, SubscriptionModule, PatientsModule, FormularyModule],
  controllers: [PrescriptionsController],
  providers: [PrescriptionsService, PrescriptionRepository],
  exports: [PrescriptionsService, PrescriptionRepository],
})
export class PrescriptionsModule {}
