import {
  parsePhoneNumberFromString,
  isSupportedCountry,
  type CountryCode,
} from "libphonenumber-js";

export const DEFAULT_COUNTRY: CountryCode = "IN";

export function normalizePhone(
  input: string,
  country: CountryCode = DEFAULT_COUNTRY,
): string | null {
  const raw = input.trim();
  if (!raw) return null;

  let phone = parsePhoneNumberFromString(raw, country);

  if (!phone?.isValid() && !raw.startsWith("+")) {
    phone = parsePhoneNumberFromString(`+${raw.replace(/\D/g, "")}`);
  }

  return phone?.isValid() ? phone.number : null;
}

export function parseCountry(value: unknown): CountryCode {
  const code = String(value ?? "").toUpperCase();
  return isSupportedCountry(code) ? (code as CountryCode) : DEFAULT_COUNTRY;
}

export function normalizeEmail(input: string, defaultDomain = "gmail.com"): string {
  const value = input.trim().toLowerCase();
  if (!value) return "";
  if (value.includes("@")) return value;
  return `${value}@${defaultDomain}`;
}
