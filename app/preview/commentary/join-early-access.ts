"use server";

import { desktopPreviewEnabled } from "../../../lib/desktop-preview";

export type SignupState = "idle" | "invalid" | "recorded" | "limited" | "unavailable" | "unconfirmed";

export async function joinEarlyAccess(_previous: SignupState, data: FormData): Promise<SignupState> {
  const origin = process.env.MOUTHFOLIO_WAITLIST_ORIGIN;
  if (!desktopPreviewEnabled() || !origin) return "unavailable";
  const value = data.get("email");
  const email = typeof value === "string" ? value.trim() : "";
  if (email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return "invalid";

  let endpoint: URL;
  try {
    const target = new URL(origin);
    if (target.protocol !== "http:" || !["localhost", "127.0.0.1", "[::1]"].includes(target.hostname)
        || target.username || target.password || target.pathname !== "/" || target.search || target.hash) return "unavailable";
    endpoint = new URL("/api/waitlist/signups", target);
  } catch (error) {
    console.warn("[mouthfolio] Invalid MOUTHFOLIO_WAITLIST_ORIGIN configuration:", error instanceof Error ? error.name : "Error");
    return "unavailable";
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, source: "mouthfolio_early_access" }),
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
    });
    if (response.status === 422) return "invalid";
    if (response.status === 429) return "limited";
    if (!response.ok) return "unconfirmed";
    const result = await response.json();
    return result?.status === "recorded" && typeof result.already_joined === "boolean" ? "recorded" : "unconfirmed";
  } catch (error) {
    console.error("[mouthfolio] Waitlist signup request failed:", error instanceof Error ? error.name : "Error");
    return "unconfirmed";
  }
}
