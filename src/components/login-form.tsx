"use client";

import { useActionState, useState } from "react";
import { requestOtp, verifyOtp, type ActionState } from "@/app/(auth)/login/actions";

const initial: ActionState = { ok: false };

export function LoginForm() {
  const [sent, requestAction, requesting] = useActionState(requestOtp, initial);
  const [verified, verifyAction, verifying] = useActionState(verifyOtp, initial);
  const [editingEmail, setEditingEmail] = useState(false);

  const awaitingCode = sent.ok && sent.email && !editingEmail ? sent.email : null;

  return (
    <div className="w-full max-w-sm space-y-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50">
      <div>
        <h1 className="text-2xl font-semibold">Find your ideal roommate</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Log in or create an account with your email.</p>
      </div>

      {!awaitingCode ? (
        <form action={requestAction} onSubmit={() => setEditingEmail(false)} className="space-y-4">
          <label className="block space-y-1">
            <span className="text-sm font-medium">Email</span>
            <input
              name="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              defaultValue={sent.email ?? ""}
              required
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-300 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500 dark:focus:ring-zinc-700"
            />
          </label>
          {sent.message && !sent.ok && (
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">
              {sent.message}
            </p>
          )}
          <button
            type="submit"
            disabled={requesting}
            className="w-full rounded-lg bg-zinc-950 py-2 font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
          >
            {requesting ? "Sending..." : "Send code"}
          </button>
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
              onClick={() => setEditingEmail(true)}
              className="underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              Use a different email
            </button>
          </p>
          <label className="block space-y-1">
            <span className="text-sm font-medium">Code</span>
            <input
              name="otp"
              inputMode="numeric"
              pattern="\d{6}"
              maxLength={6}
              autoComplete="one-time-code"
              required
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 tracking-widest text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-300 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500 dark:focus:ring-zinc-700"
            />
          </label>
          {verified.message && (
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">
              {verified.message}
            </p>
          )}
          <button
            type="submit"
            disabled={verifying}
            className="w-full rounded-lg bg-zinc-950 py-2 font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
          >
            {verifying ? "Checking..." : "Verify and continue"}
          </button>
        </form>
      )}
    </div>
  );
}