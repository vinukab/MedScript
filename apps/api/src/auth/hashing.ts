import { hash, verify, Algorithm } from "@node-rs/argon2";

/** Password hashing with argon2id (ADR-19) — OWASP-recommended, memory-hard. */
export function hashPassword(password: string): Promise<string> {
  return hash(password, { algorithm: Algorithm.Argon2id });
}

export function verifyPassword(digest: string, password: string): Promise<boolean> {
  return verify(digest, password);
}
