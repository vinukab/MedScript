import { Controller, Get } from "@nestjs/common";
import { buildOpenApiDocument } from "./openapi.builder";

/** Serves the generated OpenAPI spec. Public so tooling/clients can fetch it. */
@Controller("openapi.json")
export class OpenApiController {
  private readonly document = buildOpenApiDocument();

  @Get()
  get(): Record<string, unknown> {
    return this.document;
  }
}
