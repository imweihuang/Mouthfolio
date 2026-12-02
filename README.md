# Mouthfolio

**Their words. Their Mouthfolio.**

Explore a person’s public investment views across companies and over time.
Or start with a company and discover what people are saying about it.

A portfolio of views, with dates and original sources.

[Explore Mouthfolio](https://mouthfolio.com/) · [Run the fictional demo](#run-the-demo)

<a id="early-alpha"></a>

## Reading a company page

In **Overview**, explore reported figures alongside their reporting periods.
In **Commentary**, select an author to read their remarks about that company
over time. Open a source to check what they said and when. The client calls
a person or account whose commentary appears here a **voice**.

A mention alone doesn’t tell you where someone stands. Even when someone
expresses a view, their words don’t tell you what they own. Coverage and
dates on each page tell you which records are available.

## About the client

This repository contains the [MIT-licensed](LICENSE) client, its documented
service interface, and an offline demo. **All companies, voices, values and
excerpts in the local demo are fictional.** See the [journey guide](docs/JOURNEY.md)
for the service connection and [progress record](docs/PROGRESS.md) for milestones.

## Client and data boundary

This repository contains the client, selected design assets, documented consumer
interfaces and synthetic examples. Service connections use an authorized
interface; the client does not read the private evidence store.

ASOF Data retains source capture, evidence storage, review, permissions and
operations. This repository's license does not grant access to that service or
rights to its data. See [the source boundary](docs/SOURCE_BOUNDARY.md) before
bringing files or dependencies into this repository.

## Run the demo

Use Node **22.22.0** (`.nvmrc`) and npm **10.9.4**. All commands run from this
repository root:

```sh
npm ci --ignore-scripts
npm run guards:install
npm run dev
```

Open <http://127.0.0.1:3210> for the landing page, or
<http://127.0.0.1:3210/companies/aster-compute> for the fictional demo.
No environment file, account, backend, provider or
credential is needed to run the demo. It includes an original edition, a later correction,
a missing metric, and unavailable/revoked examples. Its fonts are local.

## Desktop commentary preview

Run `MOUTHFOLIO_DESKTOP_PREVIEW=1 npm run dev` and open
[the local homepage](http://127.0.0.1:3210/). By asset compares two views of U.S. stocks on the SPY chart. By voice follows Maya’s two Bitcoin views on a separate BTC chart. Maya, Ellis and their dated commentary are fictional. Both plots use historical prices for April 2025. The Bitcoin plot samples the last Binance BTC/USDT hourly close of each UTC day. Each example marker refers to the end of the indicated session or UTC day.

For SPY, set the server-only `MOUTHFOLIO_SPY_BARS` to a local JSON snapshot with `symbol: "SPY"`, `source: "Alpaca"`, `feed: "iex"`, `timeframe: "1Day"`, `currency: "USD"` and a `bars` list of `{date, close}` pairs covering every April 2025 trading session in order. Use provider-supplied closes. Keep this file outside the repository. Missing or incomplete history displays an unavailable state while the example commentary remains readable.

The separate sourced reader opens DonAlt’s two real Bitcoin posts and shows the prior hourly close for each post. A local pilot can also link to its configured loopback dashboard through the server-only `MOUTHFOLIO_PILOT_EXAMPLE` setting. Production builds do not serve these preview routes.

The black closing section contains the early-access email form. The hero link focuses the same field. To enable local submissions, point the server-only `MOUTHFOLIO_WAITLIST_ORIGIN` at a loopback HTTP instance of the waitlist service. The form submits the email and the source `mouthfolio_early_access` to `POST /api/waitlist/signups`. It confirms a request after that service acknowledges storage. New and repeat signups receive the same message. This preview uses a local list.

## Contributing

The [Mouthfolio visual system](docs/VISUAL_SYSTEM.md) describes the shared post-history rows and their interaction states.

Start with [CONTRIBUTING.md](CONTRIBUTING.md). After setup, run:

```sh
npm run check
npm run build
npx --no-install playwright install chromium
npm run test:browser
```

The browser check starts and stops its own production preview on a free loopback port.
It checks the landing and company entry, dates, evidence links, keyboard access, reload/Back, error states,
320/390/1440px layouts and absence of external requests. Local screenshots go
to ignored `artifacts/`. The same checks run on every PR and push to `main`.
The required GitHub check is **CI passed**; no draft or path filter skips it.

Local [publication guards](docs/SOURCE_BOUNDARY.md#local-publication-guards) inspect
staged files and outgoing history before Git sends content. New clones must install
them explicitly. They do not replace rights review or authorize a public release.

The [consumer contract](contracts/README.md),
[import manifest](docs/import-manifest.json), and
[development handoff](docs/DEVELOPMENT.md) define ownership and remaining work.
Report ordinary bugs or proposals through [GitHub issues](https://github.com/imweihuang/Mouthfolio/issues).
For vulnerabilities, follow [SECURITY.md](SECURITY.md) and avoid public disclosure
of sensitive details. Maintainers use the [source-release checklist](docs/RELEASE.md).

The `private: true` setting in `package.json` prevents accidental npm publication.

Every displayed value or attributed view should be traceable. Keep publication
time, evidence availability, reporting period and corrections distinct. Missing
evidence stays visible; the product does not infer holdings or rank investors.

## License

Original project code and the [original synthetic fixtures](fixtures/README.md)
are MIT-licensed; retain the copyright and license notice. Selected adapted code
and third-party assets are recorded in [the notices](THIRD_PARTY_NOTICES.md).
The bundled Source Serif 4 font retains SIL OFL 1.1. The code license grants no
rights to ASOF Data, real source material or trademarks.
