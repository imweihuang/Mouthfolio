"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { joinEarlyAccess, type SignupState } from "./join-early-access";

const notices: Record<SignupState, string> = {
  idle: "", recorded: "Your email was saved here. Public signup hasn’t opened yet.",
  invalid: "Enter a valid email address.",
  limited: "Too many attempts. Please try again in a few minutes.",
  unavailable: "Signup is unavailable right now. Please try again later.",
  unconfirmed: "We couldn’t confirm your request. Please try again.",
};

export function EarlyAccessForm() {
  const [state, submit, pending] = useActionState(joinEarlyAccess, "idle");
  const [email, setEmail] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const confirmation = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    // Disabling or removing the submit button can leave keyboard focus on the page body.
    if (pending || state === "idle" || document.activeElement !== document.body) return;
    (state === "recorded" ? confirmation.current : field.current)?.focus({ preventScroll: true });
  }, [pending, state]);

  return <div className="mf-access">
    {state !== "recorded" && <form action={submit} aria-label="Join Mouthfolio early access">
      <label htmlFor="early-access">Email address</label>
      <div className="mf-access-fields">
        <input ref={field} id="early-access" name="email" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={254}
          value={email} onChange={event => setEmail(event.target.value)} aria-invalid={state === "invalid" || undefined}
          aria-describedby="access-status" />
        <button disabled={pending} type="submit">{pending ? "Joining…" : "Join early access"}</button>
      </div>
    </form>}
    <div role="status" aria-live="polite" aria-atomic="true" id="access-status">
      {state === "recorded" ? <p ref={confirmation} id="early-access" tabIndex={-1}>{notices.recorded}</p> : notices[state]}
    </div>
  </div>;
}
