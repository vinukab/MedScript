import { Global, Module } from "@nestjs/common";
import { MailerService } from "./mailer.service";

/** Global so any feature can inject MailerService without importing this module. */
@Global()
@Module({
  providers: [MailerService],
  exports: [MailerService],
})
export class MailModule {}
