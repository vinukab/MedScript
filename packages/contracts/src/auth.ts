import { z } from "zod";
import { role, accountStatus } from "./common";

/** Doctor signup payload. Improves on the prototype: password min length and
 *  SLMC registration number are required (the latter anchors one-trial-per-doctor). */
export const signupInput = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email().max(80),
  password: z.string().min(8).max(128),
  medicalRegNo: z.string().min(1).max(50),
  qualification: z.string().max(50).optional(),
  phoneNumber: z.string().max(30).optional(),
  clinicName: z.string().max(120).optional(),
  clinicAddress: z.string().optional(),
});
export type SignupInput = z.infer<typeof signupInput>;

export const loginInput = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
export type LoginInput = z.infer<typeof loginInput>;

/** Access token returned to the client; refresh token is set as an httpOnly cookie. */
export const authTokenResponse = z.object({
  token: z.string(),
  doctorId: z.number().int().positive(),
});
export type AuthTokenResponse = z.infer<typeof authTokenResponse>;

export const verifyEmailInput = z.object({
  token: z.string().min(1),
});
export type VerifyEmailInput = z.infer<typeof verifyEmailInput>;

/** Current authenticated doctor (for the app shell + trial banner). */
export const meResponse = z.object({
  doctorId: z.number().int().positive(),
  name: z.string(),
  email: z.string().email(),
  role,
  accountStatus,
  trialEndsAt: z.string().nullable(),
});
export type MeResponse = z.infer<typeof meResponse>;

/** Full doctor profile (profile page + prescription letterhead). */
export const doctorProfileResponse = z.object({
  doctorId: z.number().int().positive(),
  name: z.string(),
  email: z.string().email(),
  medicalRegNo: z.string(),
  qualification: z.string().nullable(),
  registrationCouncil: z.string().nullable(),
  hospitalOrClinicName: z.string().nullable(),
  hospitalOrClinicAddress: z.string().nullable(),
  hospitalOrClinicPhone: z.string().nullable(),
  phoneNumber: z.string().nullable(),
});
export type DoctorProfileResponse = z.infer<typeof doctorProfileResponse>;
