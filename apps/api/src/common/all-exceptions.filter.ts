import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import type { Request, Response } from "express";

/** Machine-readable code for statuses that don't carry their own. */
function codeForStatus(status: number): string {
  const map: Record<number, string> = {
    400: "bad_request",
    401: "unauthorized",
    402: "payment_required",
    403: "forbidden",
    404: "not_found",
    409: "conflict",
    413: "payload_too_large",
    422: "unprocessable_entity",
    429: "too_many_requests",
    500: "internal_error",
    503: "service_unavailable",
  };
  return map[status] ?? "error";
}

interface ErrorEnvelope {
  statusCode: number;
  code: string;
  message: string;
  errors?: unknown;
  warnings?: unknown;
  trialEndsAt?: unknown;
}

/**
 * Single central error handler (ADR-16). Normalises every failure into one
 * envelope { statusCode, code, message, ... } while preserving the meaningful
 * extras a handler set — `code` (trial_expired, safety_warnings), `warnings`,
 * `errors` (zod), `trialEndsAt`. Unexpected errors are logged and returned as a
 * generic 500 so internals never leak.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger("Exception");

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      if (status >= 500) {
        this.logger.error(`${req.method} ${req.url} -> ${status}`, exception.stack);
      }
      res.status(status).json(this.toEnvelope(status, exception.getResponse()));
      return;
    }

    // Middleware errors (e.g. body-parser "entity too large" -> 413) are plain
    // Errors carrying a numeric status; honour it instead of masking as a 500.
    const carried = this.statusOf(exception);
    if (carried && carried < 500) {
      const message = exception instanceof Error ? exception.message : "Error";
      res.status(carried).json({ statusCode: carried, code: codeForStatus(carried), message });
      return;
    }

    const message = exception instanceof Error ? exception.message : String(exception);
    const stack = exception instanceof Error ? exception.stack : undefined;
    this.logger.error(`Unhandled error on ${req.method} ${req.url}: ${message}`, stack);

    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      code: "internal_error",
      message: "Internal server error",
    });
  }

  private statusOf(exception: unknown): number | null {
    const e = exception as { status?: unknown; statusCode?: unknown };
    const s = typeof e?.status === "number" ? e.status : e?.statusCode;
    return typeof s === "number" && s >= 400 && s < 600 ? s : null;
  }

  private toEnvelope(status: number, raw: unknown): ErrorEnvelope {
    if (typeof raw === "string") {
      return { statusCode: status, code: codeForStatus(status), message: raw };
    }
    const o = (raw ?? {}) as Record<string, unknown>;
    const message =
      typeof o.message === "string"
        ? o.message
        : Array.isArray(o.message)
          ? o.message.join(", ")
          : "Error";
    const env: ErrorEnvelope = {
      statusCode: status,
      code: typeof o.code === "string" && o.code ? o.code : codeForStatus(status),
      message,
    };
    if (o.errors !== undefined) env.errors = o.errors;
    if (o.warnings !== undefined) env.warnings = o.warnings;
    if (o.trialEndsAt !== undefined) env.trialEndsAt = o.trialEndsAt;
    return env;
  }
}
