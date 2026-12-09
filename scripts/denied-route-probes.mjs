// Reviewed denied routes that the production client must never expose (404 required).
// Any change to this file must be explicitly reviewed and re-pinned in scripts/publication-boundary.mjs.
export const DENIED_ROUTES = Object.freeze([
  "/api/admin",
  "/api/local-company/v1",
  "/api/mouthfolio/v0.1/companies/aster-compute/research",
  "/api/mouthfolio/v0.2/companies/anthropic/research",
  "/preview/commentary",
]);
