"use server";

import { z } from "zod";
import { normalizeEmail, normalizePhone, parseCountry } from "@/lib/normalize-identifier";

export type ActionState = {
  ok: boolean;
  message?: string;
  identifier?: string;
  channel?: "phone" | "email";
};

const emailSchema = z.object({
  identifier: z.string().trim().email("Enter a valid email address"),
});

const otpSchema = z.object({
  identifier: z.string().min(1),
  otp: z.string().regex(/^\d{6}$/, "Enter the 6-digit code"),
});

export async function requestOtp(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const channel = formData.get("channel") === "email" ? "email" : "phone";
  const raw = String(formData.get("identifier") ?? "");

  if(channel === "phone"){
    const country = parseCountry(formData.get("country"));
    const identifier = normalizePhone(raw, country);
    if(!identifier) {
      return {ok:false, message: "Enter a valid mobile number for the selected country"};
    }

    //TODO: send OTP. For global coverage, use Twilio Verify or a similar provider.

    return{ok:true, identifier, channel, message: "Code sent successfully✓ "}

  }

  const identifier = normalizeEmail(raw);
  const parsed = emailSchema.safeParse({identifier});
  if(!parsed.success) {
    return {ok:false, message: parsed.error.issues[0].message};
  }

  //TODO: send otp via email
  return{ok:true, identifier: parsed.data.identifier, channel, message:"Code sent successfully✓"}
}

export async function verifyOtp(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = otpSchema.safeParse({
    identifier: String(formData.get("identifier") ?? ""),
    otp: String(formData.get("otp") ?? "").trim(),
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0].message };
  }

  // TODO: check the code and create the session with Auth.js.
  // Stubbed: this never logs anyone in yet.

  return { ok: false, message: "Verification isn't wired up yet." };
}
