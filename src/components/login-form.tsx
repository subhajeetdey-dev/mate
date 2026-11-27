"use client";

import { useActionState, useState } from "react";
import { requestOtp, verifyOtp, type ActionState } from "@/app/(auth)/login/actions";

const initial: ActionState = { ok: false };

export function LoginForm() {
  const [channel, setChannel] = useState<"phone" | "email">("phone");
  const [sent, requestAction, requesting] = useActionState(requestOtp, initial);
  const [verified, verifyAction, verifying] = useActionState(verifyOtp, initial);

  const awaitingCode = sent.ok && sent.identifier;

  return (
    <div className="w-full max-w-sm space-y-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50">
      <div>
        <h1 className="text-2xl font-semibold">Find your ideal roommate</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Log in or create an account.</p>
      </div>

      <div className="grid grid-cols-2 gap-1 rounded-lg bg-zinc-100 p-1 text-sm dark:bg-zinc-900">
        {(["phone", "email"] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setChannel(c)}
            className={`rounded-md py-2 capitalize ${
              channel === c
                ? "bg-white text-zinc-950 shadow-sm dark:bg-zinc-800 dark:text-zinc-50"
                : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {channel === "phone" && (
        <select
          name="country"
          defaultValue="IN"
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-950 focus:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-300 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-500 dark:focus:ring-zinc-700"
        >
          <option value="IN">India (+91)</option>
          <option value="US">United States (+1)</option>
          <option value="GB">United Kingdom (+44)</option>
          <option value="AE">UAE (+971)</option>
          <option value="SG">Singapore (+65)</option>
        </select>
      )}

      {!awaitingCode ? (
        <form action={requestAction} className="space-y-4">
          <input type="hidden" name="channel" value={channel} />
          <label className="block space-y-1">
            <span className="text-sm font-medium">
              {channel === "phone" ? "Mobile Number" : "Email"}
            </span>
            <input
              name="identifier"
              type={channel === "phone" ? "tel" : "email"}
              placeholder={channel === "phone" ? "+919876543210" : "you@example.com"}
              autoComplete={channel === "phone" ? "tel" : "email"}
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
          <input type="hidden" name="identifier" value={awaitingCode} />
          {sent.message && (
            <p role="status" className="text-sm text-emerald-700 dark:text-emerald-400">
              {sent.message}
            </p>
          )}
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            We sent a 6-digit code to <span className="font-medium">{awaitingCode}</span>
          </p>
          <label className="block space-y-1">
            <span className="text-sm font-medium">Code</span>
            <input
              name="otp"
              inputMode="numeric"
              maxLength={6}
              autoComplete="one-time-code"
              required
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 tracking-widest text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-300 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-500 dark:focus:ring-zinc-700"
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
