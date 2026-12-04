"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { requestSignupOtp, verifySignupOtp, type SignupState } from "@/app/(auth)/signup/actions";
import type { CountryOption } from "@/lib/countries";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initial: SignupState = { ok: false };

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-sm text-red-600 dark:text-red-400">{message}</p>;
}

export function SignupForm({ countries }: { countries: CountryOption[] }) {
  const [sent, requestAction] = useActionState(requestSignupOtp, initial);
  const [verified, verifyAction] = useActionState(verifySignupOtp, initial);
  const [editing, setEditing] = useState(false);
  const [country, setCountry] = useState("");

  const errors = sent.fieldErrors ?? {};
  const awaitingCode = sent.ok && sent.email && !editing ? sent.email : null;
  const dialCode = countries.find((c) => c.code === country)?.dialCode;

  return (
    <div className="w-full space-y-6 rounded-2xl border border-zinc-200 bg-white p-6 text-zinc-950 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50">
      <div>
        <h1 className="text-2xl font-semibold">Create your account</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Your phone number stays private until you both agree to share contacts.
        </p>
      </div>

      {!awaitingCode ? (
        <form
          action={requestAction}
          onSubmit={() => setEditing(false)}
          className="space-y-4"
          noValidate
        >
          <div className="space-y-1.5">
            <Label htmlFor="name">Full name</Label>
            <Input
              id="name"
              name="name"
              autoComplete="name"
              defaultValue={sent.values?.name ?? ""}
              aria-invalid={!!errors.name}
              required
            />
            <FieldError message={errors.name} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              defaultValue={sent.values?.email ?? ""}
              aria-invalid={!!errors.email}
              required
            />
            <FieldError message={errors.email} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="country">Country</Label>
            <select
              id="country"
              name="country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              aria-invalid={!!errors.country}
              required
              className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30"
            >
              <option value="" disabled>
                Select your country
              </option>
              {countries.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name} ({c.dialCode})
                </option>
              ))}
            </select>
            <FieldError message={errors.country} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone number</Label>
            <div className="flex gap-2">
              <span className="flex h-9 min-w-14 items-center justify-center rounded-md border border-input px-2 text-sm text-muted-foreground">
                {dialCode ?? "+"}
              </span>
              <Input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel-national"
                defaultValue={sent.values?.phone ?? ""}
                aria-invalid={!!errors.phone}
                required
              />
            </div>
            <FieldError message={errors.phone} />
          </div>

          <SubmitButton className="w-full" pendingText="Sending...">
            Send code
          </SubmitButton>
        </form>
      ) : (
        <form action={verifyAction} className="space-y-4">
          <input type="hidden" name="email" value={awaitingCode} />
          {sent.message && (
            <p role="status" className="text-sm text-emerald-700 dark:text-emerald-400">
              {sent.message}
            </p>
          )}
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            We sent a 6-digit code to <span className="font-medium">{awaitingCode}</span>{" "}
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              Edit details
            </button>
          </p>
          <div className="space-y-1.5">
            <Label htmlFor="otp">Code</Label>
            <Input
              id="otp"
              name="otp"
              inputMode="numeric"
              pattern="\d{6}"
              maxLength={6}
              autoComplete="one-time-code"
              className="tracking-widest"
              required
            />
          </div>
          {verified.message && (
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">
              {verified.message}
            </p>
          )}
          <SubmitButton className="w-full" pendingText="Checking...">
            Verify and create account
          </SubmitButton>
        </form>
      )}

      <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-zinc-950 underline underline-offset-2 dark:text-zinc-50"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
