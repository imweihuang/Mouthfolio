import { createServiceAdapter } from "./service-adapter.ts";
import { apiVersion, ResearchUnavailable, researchValidator } from "./contract.ts";
import type { ResearchQuery } from "./contract.ts";

// Prepare the configured service format before the first reader request.
researchValidator(process.env.ASOF_DATA_API_VERSION);

// Only imported by server components. Configuration never enters component props.
// The hosting operator supplies an authorized origin; missing configuration fails closed.
export async function readServiceResearch(query: ResearchQuery) {
  if (typeof window !== "undefined") throw new ResearchUnavailable();
  const configured = process.env.ASOF_DATA_ORIGIN;
  if (!configured) throw new ResearchUnavailable();
  const origin = new URL(configured);
  const loopback = origin.hostname === "127.0.0.1" || origin.hostname === "localhost" || origin.hostname === "[::1]";
  if ((origin.protocol !== "https:" && !(origin.protocol === "http:" && loopback)) ||
      origin.username || origin.password || origin.pathname !== "/" || origin.search || origin.hash) throw new ResearchUnavailable();
  const version = apiVersion(process.env.ASOF_DATA_API_VERSION);
  return createServiceAdapter((path, init) => fetch(new URL(path, origin), init), version).read(query);
}
