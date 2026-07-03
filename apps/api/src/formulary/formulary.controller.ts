import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  UseGuards,
} from "@nestjs/common";
import {
  formularySearchQuery,
  type FormularySearchQuery,
} from "@medscript/contracts";
import { ZodValidationPipe } from "../common/zod-validation.pipe";
import { AuthGuard } from "../auth/auth.guard";
import { FormularyService } from "./formulary.service";

/**
 * Read-only drug reference. Requires auth but not an active subscription — the
 * catalog is shared reference data, not per-doctor patient data (ADR-6/11), so
 * any logged-in doctor may browse it regardless of trial state.
 */
@UseGuards(AuthGuard)
@Controller("formulary")
export class FormularyController {
  constructor(private readonly formulary: FormularyService) {}

  @Get()
  search(@Query(new ZodValidationPipe(formularySearchQuery)) query: FormularySearchQuery) {
    return this.formulary.search(query.q, query.limit);
  }

  @Get(":id")
  getOne(@Param("id", ParseIntPipe) id: number) {
    return this.formulary.getById(id);
  }
}
