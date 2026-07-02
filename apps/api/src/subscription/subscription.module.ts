import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { SubscriptionController } from "./subscription.controller";
import { SubscriptionService } from "./subscription.service";
import { SubscriptionGuard } from "./subscription.guard";
import { TrialReminderService } from "./trial-reminder.service";

@Module({
  imports: [AuthModule],
  controllers: [SubscriptionController],
  providers: [SubscriptionService, SubscriptionGuard, TrialReminderService],
  // Exported so P2's clinical write routes can apply the guard.
  exports: [SubscriptionService, SubscriptionGuard],
})
export class SubscriptionModule {}
