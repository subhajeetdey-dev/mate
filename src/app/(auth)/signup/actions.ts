"use server";

import { z } from "zod";
import { emailSchema, normalizePhone } from "@/lib/normalize-identifier";
import { isCountryCode } from "@/lib/countries";

type Field = "name" | "email" | "country" | "phone";

export type SignupState = {
  ok: boolean;
  message?: string;
  email?: string;
  fieldErrors?: Partial<Record<Field, string>>;
  values?: Record<Field, string>;
};

const signupSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name").max(80, "Name is too long"),
    email: emailSchema,
    country: z.string().refine(isCountryCode, "Select your country"),
    phone: z
      .string()
      .trim()
      .min(1, "Enter your phone number")
      .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  })
  .transform((data, ctx) => {
    const phone = isCountryCode(data.country) ? normalizePhone(data.phone, data.country) : null;
    if (!phone) {
      ctx.addIssue({
        code: "custom",
        path: ["phone"],
        message: "Enter a valid phone number for selected country",
      });
      return z.NEVER;
    }
    return { ...data, phone };
  });

const verifySchema = z.object({
  email: emailSchema,
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit code"),
});

export async function requestSignupOtp(
  _prev: SignupState,
  formData: FormData,
): Promise<SignupState> {
  const values = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    country: String(formData.get("country") ?? ""),
    phone: String(formData.get("phone") ?? ""),
  };

  const parsed = signupSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<Field, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as Field;
      fieldErrors[key] ??= issue.message;
    }
    return { ok: false, fieldErrors, values };
  }

  // TODO(feat/auth-session): if the email already has an account, email a
  // "you already have an account, log in" note instead (no enumeration).
  // Otherwise store the pending signup and send the code via Resend.
  // Don't create the User until the code is verified.
  // TODO: rate-limit per email and per IP.

  return { ok: true, email: parsed.data.email, values, message: "Code sent ✓" };
}

export async function verifySignupOtp(
  _prev: SignupState,
  formData: FormData,
): Promise<SignupState> {
  const parsed = verifySchema.safeParse({
    email: String(formData.get("email") ?? ""),
    otp: String(formData.get("otp") ?? ""),
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0].message };
  }

  // TODO(feat/auth-session): verify the code, create the User, start the session.
  return { ok: false, message: "Verification isn't wired up yet." };
}
