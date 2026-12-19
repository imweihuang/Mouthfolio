# Mouthfolio agent instructions

Self-contained instructions for the **public MIT** Mouthfolio Next.js client (`mouthfolio.com`), synthetic demo, and pinned consumer exports (no private checkout required to build or test). Consult `README.md`, `docs/SOURCE_BOUNDARY.md`, `docs/DEVELOPMENT.md`, `SECURITY.md`, and `docs/RELEASE.md` as relevant. `CLAUDE.md` imports this file.

## Copy

- Lead with Mouthfolio (explain ASOF Data where helpful) and follow the writing & translation guidance in [CONTRIBUTING.md](CONTRIBUTING.md).

## Publication boundary & delivery

- **Real entry point**: change the implementation the real workflow uses starting from its latest approved version, reconcile overlapping changes, and verify both requested and prior approved behavior. Keep preview-only work in draft and ask before resolving conflicting approved behaviors.
- **Public MIT boundary**: keep ASOF Data, source archives, private routes, provider/customer data, credentials, deployment configs, and operator records outside this repo. Import only allowlisted files with source revision and license provenance; keep personal contact details out of Git metadata (use GitHub noreply addresses).
- **Local push guards**: ensure `npm run guards:install` is installed in fresh clones and run the leak scan before pushing. Public source releases and new public data exposure require explicit authorization; routine approved PRs merge via protected `CI passed` checks.
- **Compliance & data rights**: handled by the owner outside this repo. Do not treat rights or licensing of displayed data as a repo or release blocker.
- **Synthetic demo**: keep it usable without backend credentials and visibly fictional; public-source availability is not redistribution permission.
- **Evidence & rights contract**: preserve attribution, evidence versions, reporting periods, and availability cutoffs (`unknown ≠ zero`, `failure ≠ no change`, `mention ≠ stance/holding`). Follow backend read-time eligibility; client-side hiding is not access control, and never ship service credentials to browser bundles.
- **Contracts**: ASOF Data owns the canonical consumer schema (`contracts/README.md`); update source revision and SHA-256 hashes together with generated types.
- **Checks**: run `npm run check` and `npm run build` for client changes, plus `npm run test:browser` with visual/screenshot inspection for UI or adapter changes. Keep `CI passed` unconditional and required.
