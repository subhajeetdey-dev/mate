import { z } from "zod";
import { parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js";

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, { message: "Email is to long" })
  .email({ message: "Enter a valid email address" });

export function normalizeEmail(input: string): string | null {
  const result = emailSchema.safeParse(input);
  return result.success ? result.data : null;
}

export function normalizePhone(input: string, defaultCountry?: CountryCode): string | null {
  const phone = parsePhoneNumberFromString(input.trim(), defaultCountry);
  if (!phone || !phone.isValid()) return null;
  return phone.number;
}
