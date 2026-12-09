# Mouthfolio progress

Current checkpoint: **9 December 2026**. The client source is public, the hosted
Anthropic research journey is available, and client work has expanded across
company orientation, commentary browsing, payload efficiency, brand lockup and an
opt-in local desktop preview. Integration in this repository is distinct from
hosted deployment or data qualification.

Mouthfolio starts with a company or a voice, connects reported evidence to dated
commentary, and lets readers inspect original sources inline. A **voice** is a
person or account whose public market commentary is followed. The default local
demo uses fictional information and needs no service access.

## Current state

| Area | In place | Remaining work |
|---|---|---|
| Public source & landing | The [public client repository](https://github.com/imweihuang/Mouthfolio), publication guards, root landing page (“Their words. Their Mouthfolio.”) and generated social preview card ([#22](https://github.com/imweihuang/Mouthfolio/pull/22), [#25](https://github.com/imweihuang/Mouthfolio/pull/25), [#26](https://github.com/imweihuang/Mouthfolio/pull/26)) are integrated. | Review each future import and preserve the boundary between client code and service data. |
| Company orientation (v0.4) | Optional `v0.4` company disclosures show dated products, delivery channels and listing applications beside exact receipts without inventing trading status ([#18](https://github.com/imweihuang/Mouthfolio/pull/18)). | Coordinate retirement of legacy `v0.2`/`v0.3` endpoints once backend consumers move fully to `v0.4`. |
| Commentary & payloads | Shared commentary card layout, URL-backed voice/type/order filters, precomputed sort keys and compact payloads keep full receipt details on demand across commentary, notebook, financials and sources ([#28](https://github.com/imweihuang/Mouthfolio/pull/28), [#30](https://github.com/imweihuang/Mouthfolio/pull/30)–[#34](https://github.com/imweihuang/Mouthfolio/pull/34)). | Broaden qualified company and commentary coverage as backend archives grow. |
| Reader reliability | On-demand “What changed” notebook, immediate source dismissal during pending navigation, detached-dialog history guards and streamed-reader hydration protection ([#19](https://github.com/imweihuang/Mouthfolio/pull/19)–[#21](https://github.com/imweihuang/Mouthfolio/pull/21), [#23](https://github.com/imweihuang/Mouthfolio/pull/23), [#24](https://github.com/imweihuang/Mouthfolio/pull/24)). | Complete the filing reader and expand cross-company voice history. |
| Desktop preview & brand | Approved Mouthfolio v1 lockup (`BrandLogo`) and opt-in local desktop commentary preview (`MOUTHFOLIO_DESKTOP_PREVIEW=1`) with interactive SPY/BTC examples, two-post Bitcoin reader and local waitlist form ([#29](https://github.com/imweihuang/Mouthfolio/pull/29)). | Production builds do not serve preview routes; wider productization and reader trials remain open. |
| Hosted Anthropic slice | [Anthropic on Mouthfolio](https://asof.io/mouthfolio/companies/anthropic) connects reported SEC filing figures with a partial commentary archive, eligible Record TLDR summaries and original sources. | Broaden qualified coverage, add additional hosted companies and gather reader feedback. |

[Open the Anthropic alpha](https://asof.io/mouthfolio/companies/anthropic).
The page shows the date of its newest eligible commentary. Coverage is partial;
archive freshness does not establish complete reactions to a filing.
Missing evidence stays visible. There is no stable API or
production-support commitment during this alpha.

ASOF Research and ASOF Chat remain separate product directions with no active
development planned. A public client repository does not grant rights to service
data; the [source boundary](SOURCE_BOUNDARY.md) remains in force.

## Client updates: November – December 2026

- **Landing and positioning ([#22](https://github.com/imweihuang/Mouthfolio/pull/22), [#25](https://github.com/imweihuang/Mouthfolio/pull/25), [#26](https://github.com/imweihuang/Mouthfolio/pull/26))**: Added the root landing page with company and voice reading entry points, base-path-safe links, `noindex, nofollow` metadata and a locally generated `1200 × 630` social preview image.
- **Reader responsiveness and streaming safety ([#19](https://github.com/imweihuang/Mouthfolio/pull/19)–[#21](https://github.com/imweihuang/Mouthfolio/pull/21), [#23](https://github.com/imweihuang/Mouthfolio/pull/23), [#24](https://github.com/imweihuang/Mouthfolio/pull/24))**: Restored the on-demand research notebook, honored in-flight source dismissal across research links, guarded detached-dialog history callbacks and protected streamed reader hydration.
- **Commentary feed and compact payloads ([#28](https://github.com/imweihuang/Mouthfolio/pull/28), [#30](https://github.com/imweihuang/Mouthfolio/pull/30)–[#34](https://github.com/imweihuang/Mouthfolio/pull/34))**: Unified the company commentary card layout, precomputed commentary sort keys, and trimmed notebook, commentary, source-library and financial-comparison props so full receipt records transfer only when selected.
- **Brand lockup and local desktop preview ([#29](https://github.com/imweihuang/Mouthfolio/pull/29))**: Vendored the approved Mouthfolio v1 lockup and added the development-only desktop commentary preview (`MOUTHFOLIO_DESKTOP_PREVIEW=1`) featuring interactive historical SPY/BTC price charts with fictional voices, the two-post DonAlt Bitcoin spread and a loopback-only early-access form (`MOUTHFOLIO_WAITLIST_ORIGIN`).

Anthropic remains the first hosted company. Additional companies require
qualified company facts, attributed commentary and source coverage; client
updates alone do not establish production admission, deployment or customer demand.

## Historical checkpoint: 31 October 2026

[Investor story #18](https://github.com/imweihuang/Mouthfolio/pull/18) organized
the company journey around Overview, Commentary, Financials and Sources, adding
compact financial comparisons, a conditional operating cash-flow bridge, URL-backed
commentary controls and optional `v0.4` dated company disclosures.

## Historical checkpoint: 28 October 2026

[Foundation #1](https://github.com/imweihuang/Mouthfolio/pull/1) integrated the
independent client and fictional demo, followed by [Journey #3](https://github.com/imweihuang/Mouthfolio/pull/3)
connecting company, voice and source views. The current state above supersedes
those earlier checkpoints without turning local verification into hosted acceptance.

## Keeping this record current

Update the date and affected state when evidence changes. Link the relevant PR
or user-facing result, and distinguish integration, local verification and hosted
acceptance. Keep private operations and source evidence outside this repository.
See the [journey guide](JOURNEY.md) for current client behavior.
