import { SetMetadata } from "@nestjs/common";

export const READ_ONLY_KEY = "subscription:readonly";

/** Marks a route read-only — still reachable after the trial lapses (ADR-20). */
export const ReadOnly = () => SetMetadata(READ_ONLY_KEY, true);
