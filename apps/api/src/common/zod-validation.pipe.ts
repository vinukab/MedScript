import {
  PipeTransform,
  Injectable,
  BadRequestException,
} from "@nestjs/common";
import type { ZodSchema } from "zod";

/**
 * Validates a request payload against a zod schema from @medscript/contracts (ADR-7).
 * Usage: `@Body(new ZodValidationPipe(signupInput)) body: SignupInput`.
 */
@Injectable()
export class ZodValidationPipe<T> implements PipeTransform {
  constructor(private readonly schema: ZodSchema<T>) {}

  transform(value: unknown): T {
    const result = this.schema.safeParse(value);
    if (!result.success) {
      throw new BadRequestException({
        message: "Validation failed",
        errors: result.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      });
    }
    return result.data;
  }
}
