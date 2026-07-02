import type { Response } from "express";
import type { Env } from "../config/env";

export const REFRESH_COOKIE = "refresh_token";

/**
 * The refresh token lives in an httpOnly cookie. Same-origin behind the reverse
 * proxy (ADR-21) means it is first-party `SameSite=Lax` — safer than the
 * prototype's cross-site `SameSite=None`.
 */
export function setRefreshCookie(res: Response, token: string, env: Env): void {
  res.cookie(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    domain: env.COOKIE_DOMAIN,
    maxAge: env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
  });
}

export function clearRefreshCookie(res: Response, env: Env): void {
  res.clearCookie(REFRESH_COOKIE, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    domain: env.COOKIE_DOMAIN,
  });
}
