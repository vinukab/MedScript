import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import type {
  FormularyDrugDetail,
  FormularySearchResponse,
} from "@medscript/contracts";
import type { FormularyProvider } from "@medscript/formulary";
import { FORMULARY_PROVIDER } from "./formulary.tokens";

/** Reads the formulary through the provider seam (ADR-11); no direct DB access. */
@Injectable()
export class FormularyService {
  constructor(
    @Inject(FORMULARY_PROVIDER) private readonly formulary: FormularyProvider,
  ) {}

  async search(q: string, limit: number): Promise<FormularySearchResponse> {
    const items = await this.formulary.search(q, limit);
    return { items };
  }

  async getById(id: number): Promise<FormularyDrugDetail> {
    const drug = await this.formulary.getById(id);
    if (!drug) throw new NotFoundException("Drug not found");
    return drug;
  }
}
