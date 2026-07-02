import { SetMetadata } from "@nestjs/common";

export const READ_ONLY_KEY = "subscription:readonly";

/**
 * Marks a route as read-only: still accessible to accounts whose trial has
 * lapsed (records are never paywalled — ADR-20). Undecorated routes are treated
 * as writes and require an active subscription.
 */
export const ReadOnly = () => SetMetadata(READ_ONLY_KEY, true);
