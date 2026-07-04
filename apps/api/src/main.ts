import "reflect-metadata";
import "dotenv/config";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { Logger } from "nestjs-pino";
import { AppModule } from "./app.module";
import { ENV, type Env } from "./config/env";

async function bootstrap(): Promise<void> {
  // Buffer early logs until the pino logger is ready, then route everything to it.
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bufferLogs: true });
  app.useLogger(app.get(Logger));

  // Cap request bodies — these are small JSON payloads; reject oversized input early.
  app.useBodyParser("json", { limit: "100kb" });
  // PayHere posts its notify callback as form-urlencoded.
  app.useBodyParser("urlencoded", { extended: true, limit: "100kb" });

  // No CORS — web and API are same-origin behind the proxy (ADR-21).
  app.use(helmet());
  app.use(cookieParser());
  app.enableShutdownHooks();

  const env = app.get<Env>(ENV);
  await app.listen(env.PORT);
  app.get(Logger).log(`MedScript API listening on http://localhost:${env.PORT}`);
}

void bootstrap();
