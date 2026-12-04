"use server";

import { z } from "zod";
import { emailSchema } from "@/lib/normalize-identifier";

export type ActionState = {
  ok: boolean;
  message?: string;
  email?: string;
};

const requestSchema = z.object({
  email: emailSchema,
});

const verifySchema = z.object({
  email: emailSchema,
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit code"),
});

export async function requestOtp(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = requestSchema.safeParse({
    email: String(formData.get("email") ?? ""),
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0].message };
  }

  // TODO(feat/auth-session): send the code via Auth.js + Resend.
  // TODO: rate-limit per email and per IP before going live.

  return { ok: true, email: parsed.data.email, message: "Code sent ✓" };
}

export async function verifyOtp(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = verifySchema.safeParse({
    email: String(formData.get("email") ?? ""),
    otp: String(formData.get("otp") ?? ""),
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0].message };
  }

  // TODO(feat/auth-session): verify the code and create the session with Auth.js.
  // Stubbed: this never logs anyone in yet.

  return { ok: false, message: "Verification isn't wired up yet." };
}
