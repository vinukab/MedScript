import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { FormularyController } from "./formulary.controller";
import { FormularyService } from "./formulary.service";
import { LocalFormularyProvider } from "./local-formulary.provider";
import { FORMULARY_PROVIDER } from "./formulary.tokens";

@Module({
  imports: [AuthModule],
  controllers: [FormularyController],
  providers: [
    FormularyService,
    // Bind the interface to the local adapter; swap this line for a licensed
    // provider later without touching consumers (ADR-11).
    { provide: FORMULARY_PROVIDER, useClass: LocalFormularyProvider },
  ],
  // Exported so P3b's prescription safety engine can reuse the provider.
  exports: [FORMULARY_PROVIDER],
})
export class FormularyModule {}
