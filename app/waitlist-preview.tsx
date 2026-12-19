"use client";

import { useState } from "react";

// Local interaction study only. No field has a name. No values are saved or transmitted.
export function WaitlistPreview() {
  const [step, setStep] = useState<"email" | "voice" | "done">("email");
  return <div className="mf-signup" aria-live="polite">
    {step === "done" ? <div className="mf-finished">
      <strong>Preview complete</strong>
      <p>No signup was made. Nothing was saved or sent.</p>
      <button type="button" className="mf-restart" autoFocus onClick={event => {
        const signup = event.currentTarget.closest(".mf-signup");
        setStep("email");
        requestAnimationFrame(() => signup?.querySelector("input")?.focus());
      }}>Start over</button>
    </div> : <>
      <form key={step} onSubmit={event => {
        event.preventDefault();
        setStep(step === "email" ? "voice" : "done");
      }}>
        <label>
          {step === "email" ? <>
            <span className="mf-sr-only">Sample email address</span>
            <input type="email" required autoComplete="off" placeholder="Email address"
              defaultValue="reader@example.com" aria-describedby="preview-note" />
          </> : <>
            <span className="mf-sr-only">Which investors would you like to follow? Optional</span>
            <input autoFocus type="text" autoComplete="off" maxLength={180} placeholder="Investor names" aria-describedby="preview-note" />
          </>}
        </label>
        <button className="mf-home-cta" type="submit">{step === "email" ? "Join" : "Finish"}</button>
      </form>
      <div className="mf-form-caption"><span id="preview-note">{step === "email" ? "Preview only. Nothing is saved or sent." : "Optional. Nothing is saved or sent."}</span>
        {step === "voice" && <button className="mf-restart" type="button" onClick={() => setStep("done")}>Skip</button>}
      </div>
    </>}
  </div>;
}
