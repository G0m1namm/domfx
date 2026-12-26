# domfx

GPU edge effects for live DOM elements. Choose from 21 effects, including Electricity, Frost, Fire, Slime, Burned paper, Kinetic bloom and geometric patterns. Animate automatically or control time and intensity with your code or GSAP.

`1.0.0-beta.0` is on npm. The public API is frozen: during beta it changes only to fix a defect in the contract. See [Upgrading](https://domfx.dev/docs/upgrading/).

Explore the [website and documentation](https://domfx.dev).

## Quickstart and usage

Start with the [consumer quickstart](QUICKSTART.md) for verified standalone and GSAP examples, npm installation, lifecycle ownership, and support limits.

Package-specific contracts and API references live in their respective package guides:

- [`@domfx/core`](packages/core/README.md) — DOM/framework/GPU-independent effect types, installed automatically
- [`@domfx/browser`](packages/domfx/README.md) — browser capture and internal TypeGPU renderer
- [`@domfx/gsap`](packages/gsap/README.md) — optional GSAP lifecycle helpers

## Support limits

All effects share capture, placement, animation controls and cleanup. Local Chromium checks cover capture, GPU distances, rendering, lifecycle and GSAP controls. They do not establish broad browser support or performance guarantees.

- See the [browser support record](engineering/browser-support.md) for measured environments and untested coverage.
- See [GLOSSARY.md](GLOSSARY.md) for shared domain terminology.

## Development

Use Node 22.22.3 (`.nvmrc`) and pnpm 11.5.0 (`packageManager`). From the repository root:

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm demo
```

Open the website in a WebGPU-enabled browser. After library edits, rebuild packages (`pnpm build`) and restart `pnpm demo`. The original page remains usable when effects are unavailable.

Key development commands:

- `pnpm demo` / `pnpm web` — build packages and start the Astro website
- `pnpm build:web` / `pnpm preview:web` — build and serve the website with Starlight docs
- `pnpm test:docs` — check composed docs, live labs, search and discovery
- `pnpm check` — formatting, lint, boundaries, builds, types, unit and packed-contract tests
- `pnpm test:web:smoke` — development/production website smoke suite with WebGPU unavailable
- `pnpm agent:verify` — repository checks, production website build, and smoke verification
- `pnpm format` / `pnpm lint` — Oxfmt and Oxlint

Install Chromium for testing with `pnpm --filter @domfx/web exec playwright install chromium`. Effect API conventions and future control design checks are documented in [engineering/effect-api.md](engineering/effect-api.md). Detailed verification commands, GPU backends, and measurement suites are documented in [CONTRIBUTING.md](CONTRIBUTING.md) and [HARNESS.md](HARNESS.md).

## Workspace structure

```text
packages/core   → DOM/framework/GPU-independent contracts and computation
packages/domfx  → browser capture and internal TypeGPU renderer; consumes core
packages/gsap   → optional GSAP lifecycle helpers
packages/site   → private shared catalog, site chrome, fonts and design tokens
apps/web        → Astro marketing website and public examples
apps/docs       → Starlight documentation, composed into the website under /docs/
tests/gpu       → package-private regression fixtures and numerical tests; no demo app
```

The three libraries target the `@domfx` npm scope; apps, fixtures and site resources stay private. The website and test fixtures import built package exports.

## Contributing and verification

- [CONTRIBUTING.md](CONTRIBUTING.md) defines code conventions, commit formats, dependency boundaries, and the verification process.
- [HARNESS.md](HARNESS.md) provides executable verification (`pnpm agent:verify`) and task briefs (`pnpm agent:brief`).
- [Artifact policy](engineering/artifact-policy.md) defines publication boundaries, durable documentation vs. local state, and document formats.

CI runs fast repository checks, production builds, and a GPU-independent website smoke suite. Full GPU runs stay local.

## Repository maintenance and releases

- [.github/REPOSITORY_SETTINGS.md](.github/REPOSITORY_SETTINGS.md) records branch rules, label taxonomies, security policies, and shared maintenance routines.
- [RELEASING.md](RELEASING.md) defines the manual first-alpha release and artifact approval process.

For website maintenance, see the [Cloudflare deployment guide](engineering/website-deployment.md).

## License and inspiration

domfx is [MIT licensed](LICENSE). Dependencies retain their own licenses; GSAP is not relicensed by this project. Vendored skills retain their upstream MIT notices; see [skill provenance](engineering/skills.md).

Inspired by [Kugiri](https://github.com/edoardolunardi/kugiri)'s library-and-demo approach. No Kugiri implementation code was copied.

[Yangshun Tay](https://github.com/yangshun)'s work on [Ultrastorage](https://ultrastorage.dev/) also inspired me to build with AI, making tools I previously couldn't create feel possible.
