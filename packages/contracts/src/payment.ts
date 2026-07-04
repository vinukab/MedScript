import { z } from "zod";

/** Matches the prototype's shape (amount is a string). */
export const activationFeeResponse = z.object({
  amount: z.string(),
  currency: z.string(),
  formatted: z.string(),
});
export type ActivationFeeResponse = z.infer<typeof activationFeeResponse>;

/** The PayHere checkout URL + the exact fields to POST to it (prototype shape). */
export const checkoutResponse = z.object({
  checkout_url: z.string(),
  checkout_data: z.record(z.string()),
});
export type CheckoutResponse = z.infer<typeof checkoutResponse>;

export const activationStatusResponse = z.object({
  account_status: z.string(),
  payment_completed_at: z.string().nullable(),
  transaction: z
    .object({
      order_id: z.string(),
      amount: z.string(),
      currency: z.string(),
      status: z.string(),
      payment_method: z.string().nullable(),
      created_at: z.string(),
      updated_at: z.string(),
    })
    .nullable(),
});
export type ActivationStatusResponse = z.infer<typeof activationStatusResponse>;
