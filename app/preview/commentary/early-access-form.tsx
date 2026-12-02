"use client";

import { useActionState, useState } from "react";
import { joinEarlyAccess, type SignupState } from "./join-early-access";

const notices: Record<SignupState, string> = {
  idle: "", recorded: "Your early-access request was saved in this preview.",
  invalid: "Enter a valid email address.",
  limited: "Too many attempts. Please try again in a few minutes.",
  unavailable: "Signup is unavailable in this copy of the preview.",
  unconfirmed: "We couldn’t confirm your request. Please try again.",
};

export function EarlyAccessForm() {
  const [state, submit, pending] = useActionState(joinEarlyAccess, "idle");
  const [email, setEmail] = useState("");
  return <div className="mf-access">
    {state !== "recorded" && <form action={submit} aria-label="Join Mouthfolio early access">
      <label htmlFor="early-access">Email address</label>
      <div className="mf-access-fields">
        <input id="early-access" name="email" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={254}
          value={email} onChange={event => setEmail(event.target.value)} aria-invalid={state === "invalid" || undefined}
          aria-describedby="access-note access-status" />
        <button disabled={pending} type="submit">{pending ? "Joining…" : "Join early access"}</button>
      </div>
      <p className="mf-access-note" id="access-note">Desktop preview · Requests stay on this device.</p>
    </form>}
    <div role="status" aria-live="polite" aria-atomic="true" id="access-status">
      {state === "recorded" ? <p id="early-access" tabIndex={-1}>{notices.recorded}</p> : notices[state]}
    </div>
  </div>;
}
