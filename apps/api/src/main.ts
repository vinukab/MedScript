import "reflect-metadata";
import "dotenv/config";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { ENV, type Env } from "./config/env";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  // Security headers + cookie parsing. No CORS: web and API are same-origin
  // behind a reverse proxy (ADR-21).
  app.use(helmet());
  app.use(cookieParser());
  app.enableShutdownHooks();

  const env = app.get<Env>(ENV);
  await app.listen(env.PORT);
  // eslint-disable-next-line no-console
  console.log(`MedScript API listening on http://localhost:${env.PORT}`);
}

void bootstrap();
