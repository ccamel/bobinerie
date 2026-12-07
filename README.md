# La Bobinerie

![Bobinerie Banner](banner.webp)

> 🧵 _La Bobinerie_ - Haberdashery of [Bobine](https://bobine.tech) modules: serious primitives, educational gems, and esoteric oddities. Grab, deploy, fork at will.

**[Try L’Établi](https://ccamel.github.io/bobinerie/)** — your own Bobine in a browser tab, with Turbo on the workbench and the contracts already deployed.

<p align="center">
  <a href="https://img.shields.io/github/v/release/ccamel/bobinerie"><img src="https://img.shields.io/badge/Open%20since-2025-cyan?style=for-the-badge" alt="Open since 2025"></a>
  <a href="https://github.com/hazae41/awesome-bobine"><img src="https://img.shields.io/badge/AWESOME-BOBINE-7B3FE4?style=for-the-badge&logo=awesomelists&logoColor=white" alt="Awesome"></a>
  <a href="https://github.com/ccamel/bobinerie/releases"><img src="https://img.shields.io/github/v/release/ccamel/bobinerie?style=for-the-badge" alt="Version"></a>
</p>

<p align="center">
  <a href="https://www.assemblyscript.org/"><img src="https://img.shields.io/badge/Pure-AssemblyScript-007ACC?style=for-the-badge&logo=assemblyscript&logoColor=white" alt="AssemblyScript"></a>
  <a href="https://nixos.org/"><img src="https://img.shields.io/badge/Built_With-Nix-5277C3.svg?style=for-the-badge&logo=nixos&logoColor=white" alt="Built with Nix"></a>
  <a href="https://x.com/hazae41/status/2001986156834267231"><img src="https://img.shields.io/badge/Commit_Convention-Daft-orange?style=for-the-badge" alt="Commit Convention: DAFT"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge" alt="License: MIT"></a>
</p>

<p align="center">⸟</p>

<p align="center">
  <a href="https://github.com/ccamel/bobinerie/actions/workflows/build.yml"><img src="https://img.shields.io/github/actions/workflow/status/ccamel/bobinerie/build.yml?label=build" alt="Build"></a>
  <a href="https://github.com/ccamel/bobinerie/actions/workflows/lint-code.yml"><img src="https://img.shields.io/github/actions/workflow/status/ccamel/bobinerie/lint-code.yml?label=lint" alt="Lint"></a>
  <a href="https://github.com/ccamel/bobinerie/actions/workflows/deploy.yml"><img src="https://img.shields.io/github/actions/workflow/status/ccamel/bobinerie/deploy.yml?label=deploy" alt="Deploy"></a>
  <a href="https://github.com/ccamel/bobinerie/actions/workflows/e2e.yml"><img src="https://img.shields.io/github/actions/workflow/status/ccamel/bobinerie/e2e.yml?label=e2e%20tests" alt="E2E Tests"></a>
  <a href="https://codecov.io/gh/ccamel/bobinerie" ><img src="https://codecov.io/gh/ccamel/bobinerie/graph/badge.svg?token=IV25dGbvWg" alt="Codecov"/></a>
</p>

## Le Comptoir

Available now:

### Contracts

<!-- CONTRACTS:START -->

<table>
<tr>
<td width="50%" valign="top">
<h3><a href="contracts/counter/README.md">Counter</a></h3>
<p><strong>Per-account counter with Ed25519 session authentication.</strong></p>
<p><img alt="pedagogical" src="https://img.shields.io/badge/pedagogical-2EC4B6" /></p>
<p>》<a href="contracts/counter/README.md">open doc</a></p>
</td>
<td width="50%" valign="top">
<h3><a href="contracts/forth/README.md">Forth</a></h3>
<p><strong>On-chain Forth interpreter contract for Bobine.</strong></p>
<p><img alt="vm" src="https://img.shields.io/badge/vm-3A86FF" /></p>
<p>》<a href="contracts/forth/README.md">open doc</a></p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<h3><a href="contracts/multisig/README.md">Multisig</a></h3>
<p><strong>Threshold-based authorization contract for Bobine call execution.</strong></p>
<p><img alt="governance" src="https://img.shields.io/badge/governance-FF6B35" /></p>
<p>》<a href="contracts/multisig/README.md">open doc</a></p>
</td>
<td width="50%" valign="top">
<h3><a href="contracts/pool-xyk/README.md">Pool XYK</a></h3>
<p><strong>XYK (constant-product) AMM pool for two fungible tokens: add/remove liquidity, swap, fee in bps.</strong></p>
<p><img alt="defi" src="https://img.shields.io/badge/defi-6C63FF" /></p>
<p>》<a href="contracts/pool-xyk/README.md">open doc</a></p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<h3><a href="contracts/say-my-name/README.md">Say My Name</a></h3>
<p><strong>A simple name storage contract that remembers who you are.</strong></p>
<p><img alt="pedagogical" src="https://img.shields.io/badge/pedagogical-2EC4B6" /></p>
<p>》<a href="contracts/say-my-name/README.md">open doc</a></p>
</td>
<td width="50%" valign="top">
<h3><a href="contracts/sigil/README.md">Sigil</a></h3>
<p><strong>Account-bound on-chain sigil (SVG PFP): mint one per derived address, optional on-chain tag.</strong></p>
<p><img alt="creative" src="https://img.shields.io/badge/creative-FF9F1C" /></p>
<p>》<a href="contracts/sigil/README.md">open doc</a></p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<h3><a href="contracts/token-fungible/README.md">Token Fungible</a></h3>
<p><strong>A minimal fungible token module for Bobine, designed to be a boring, reliable building block for DeFi modules (pools, routers, etc.).</strong></p>
<p><img alt="defi" src="https://img.shields.io/badge/defi-6C63FF" /></p>
<p>》<a href="contracts/token-fungible/README.md">open doc</a></p>
</td>
<td width="50%" valign="top"></td>
</tr>
</table>

<!-- CONTRACTS:END -->

### Agent Skills

<!-- SKILLS:START -->

<table>
<tr>
<td width="50%" valign="top">
<h3><a href="skills/bobine-contract-caller/SKILL.md">Bobine Contract Caller</a></h3>
<p><strong>Use when you need to call deployed Bobine modules with typed params or perform a signed Ed25519 call through an auth module.</strong></p>
<p><img alt="portable skill" src="https://img.shields.io/badge/portable-skill-1D3557" /></p>
<p>》<a href="skills/bobine-contract-caller/SKILL.md">open doc</a></p>
</td>
<td width="50%" valign="top"></td>
</tr>
</table>

<!-- SKILLS:END -->

## Le Manuel de l’Artisan

### Project Structure

```txt
bobinerie/
├── contracts/               # All the smart contracts
│   └── say-my-name/         # A single contract
│       ├── contract.feature # BDD tests (specifications)
│       ├── out/             # Compiled outputs (WASM + types)
│       ├── README.md        # Contract documentation
│       ├── src
│       │   ├── mod.ts
│       │   └── mods
│       │       └── mod.ts
│       └── tsconfig.json
├── skills/                  # Public portable agent skills
│   └── bobine-contract-caller
│       ├── SKILL.md         # Skill definition with version in frontmatter
│       ├── references
│       └── scripts
├── demo/                    # L’Établi, the in-browser playground
├── run/                     # Deployment & execution scripts
└── package.json             # Build scripts
```

### Setup

Enter the pinned Nix toolchain, then install the lockfile:

```bash
nix develop
npm ci
```

The contracts target the [Bobine](https://github.com/hazae41/bobine) WASM runtime.
The deployment and call tools use [Turbine](https://github.com/hazae41/turbine)
over JSON-RPC. `npm ci` installs the versions tested together in CI.

`npm ci` applies a [local patch](patches/bobine-0.1.13.patch) to Bobine 0.1.13.
It preserves early worker replies and transports Ed25519 verification results
as WASM `i32` values because the worker codec cannot serialize booleans. A
remote Turbine instance on this Bobine version needs the same fixes.

Start a local Turbine instance and leave it running:

```bash
npm run serve -- ./out/turbine --port=8080
```

The CLI defaults to `http://localhost:8080`. To use another Turbine instance,
set `SERVER` in `.env.local`:

```env
SERVER=http://localhost:8080
```

### Quick Start

Build and deploy the example contract:

```bash
CONTRACT=say-my-name npm run contract:build
ADDRESS=$(CONTRACT=say-my-name npm -s run contract:produce)
npm run execute -- "$ADDRESS" say_my_name text:Alice
npm run execute -- "$ADDRESS" say_my_name text:Bob
# The second call returns Alice.
```

Other common tasks:

- Build a single contract: `CONTRACT=say-my-name npm run contract:build`
- Produce all contracts: `npm run produce`
- Generate docs: `npm run docs`
- Run local E2E tests: `npm test` (starts a fresh Turbine instance per scenario)
- Run tests with coverage: `npm run test:coverage` (measures test infrastructure, not WASM contract code)

### L’Établi

The [browser playground](https://ccamel.github.io/bobinerie/) opens Turbo on a private
Turbine instance. The terminal prints the addresses on the bench. Enter `u <address>`
for `say-my-name`, then `c say_my_name text:Alice` and `c say_my_name text:Bob`.
The second call returns Alice. The guest has no external network, so wallet
connections are not available in the browser playground.

### Signed calls

Build and deploy the [OpenBob Ed25519 module](https://github.com/hazae41/openbob/tree/6e4b602b9517873dbe3a075f7698f42bdd7d85a2/mods/ed25519)
adapted to the current runtime ABI. Save the address printed by the deploy command:

```bash
npm run auth:build
deno run -A ./run/src/mods/produce/mod.ts ./out/ed25519.wasm
npm run keygen
```

Copy `SIGKEY` and `PUBKEY` from `keygen` to `.env.local` and set `CHAIN` to
the `uuid` in the Turbine node’s `config.json` (`./out/turbine/config.json`
for the local example). Keep `.env.local` private.

## Avis aux artisans

Got a useful contract, skill, or intriguing experiment? Put it on the shelves.

### Publishing a contract

1. Create your contract in `contracts/your-contract-name/`
2. Write comprehensive [cucumber BDD](https://cucumber.io/) tests in `contracts/your-contract-name/contract.feature`
3. Add [JSDoc](https://jsdoc.app/) documentation to all public API functions
4. Run `npm run docs` to refresh the catalog and contract docs
5. Submit a PR

### Publishing a skill

1. Create your skill in `skills/your-skill-name/`
2. Add a portable `SKILL.md` with semver `version` in the frontmatter
3. Add `scripts/` and `references/` only when they materially help the agent
4. Validate the skill with `skills-ref validate skills/your-skill-name`
5. Run `npm run docs` to refresh the catalog, then submit a PR

All contributions welcome, from serious primitives to silly meme contracts and tools.
