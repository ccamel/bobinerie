---
name: bobine-contract-caller
license: MIT
description: >
  Use when you need to call deployed Bobine modules with typed params or
  perform a signed Ed25519 call through an auth module.
metadata:
  version: 0.2.0
  openclaw:
    requires:
      bins:
        - node
    emoji: "🧵"
    homepage: https://github.com/hazae41/bobine
    os:
      - linux
      - darwin
      - win32
---

# Bobine Contract Caller

Default entrypoint: `scripts/call_bobine.mjs`.

## Upstream references

- Concept overview: <https://www.bobine.tech/>
- Bobine project: <https://github.com/hazae41/bobine>
- Standard libraries for Bobine WebAssembly VM: <https://github.com/hazae41/stdbob>
- Turbine HTTP server: <https://github.com/hazae41/turbine>
- OpenBob Ed25519 auth module: <https://github.com/hazae41/openbob/tree/6e4b602b9517873dbe3a075f7698f42bdd7d85a2/mods/ed25519>
- Packed wire format: <https://github.com/hazae41/webpack>

## Scope

- Calling a deployed Bobine module through Turbine's `bob_execute` JSON-RPC method over HTTP
- Preparing typed Bobine params for contract methods
- Generating Ed25519 keys for Bobine auth sessions
- Performing an authenticated `ed25519` call with nonce handling and signature

## Runtime requirements

- Node.js 20+ (no repo checkout, package install, or project dependencies needed)
- Network access to a compatible server (Turbine 0.1.8 / Bobine 0.1.13)

## Load on demand

- Read `references/params.md` only when params use packed arrays or quoted `text:` payloads
- Read `references/runtime.md` only when spark handling, outputs, or failure modes are unclear
- Use `scripts/keygen.mjs` only when the call needs `ed25519` auth
- Use `scripts/call_bobine.mjs` for all unsigned and signed calls

## Quick workflow

1. Use `scripts/call_bobine.mjs` as the default entrypoint for Bobine interactions.
2. Read `references/params.md` only if params are nested, packed, or need quoted `text:`.
3. Generate keys if the call needs `ed25519` auth:

   ```bash
   node ./scripts/keygen.mjs
   ```

4. Call the target contract with explicit arguments:

   ```bash
   node ./scripts/call_bobine.mjs \
     --server http://localhost:8080 \
     --module <target-module> \
     --method <target-method> \
     --param text:Alice
   ```

## Inputs

- `call_bobine.mjs`
  - `--server`: Turbine HTTP endpoint (for example `http://localhost:8080`)
  - `--module`: target module address
  - `--method`: target method name
  - `--param`: repeat once per typed param
  - `--auth-module`: optional deployed `ed25519` auth module address
  - `--sigkey`: required when `--auth-module` is provided
  - `--pubkey`: required when `--auth-module` is provided
  - `--chain`: required for signed calls; use the UUID from Turbine's `data/config.json`
  - `--spark-hex`: optional one-off 32-byte spark for the final call only
  - `--spark-effort`: optional inline effort target for requests without an explicit spark, including signed nonce lookups

## Param rules

- Scalars:
  - `null`
  - `blob:<hex>`
  - `bigint:<value>`
  - `number:<value>`
  - `text:<value>`
- Arrays:
  - `pack:[...]`
  - `array:[...]`
- Nesting is allowed
- Quote the whole shell argument when it contains brackets, commas, or spaces
- Quote the `text:` payload itself when it contains `,` or `]`, for example `text:"a,b]"`

## Gotchas

- `--param` is one top-level Bobine param per flag; nested arrays stay inside a single typed param string
- `text:` values containing `,` or `]` must quote the payload itself, for example `text:"a,b]"`
- Signed calls require all of `--auth-module`, `--sigkey`, `--pubkey`, and `--chain`
- Turbine rejects duplicate effort values. A signed call always generates separate effort for its nonce lookup, even when you provide `--spark-hex` for the final call.
- `keygen.mjs` prints secret material, so do not paste its output back to the user unless they explicitly ask for it

## Signed call behavior

1. Copy the `uuid` from `data/config.json` on the Turbine host (or `config.json` in its configured data directory) into `--chain`. For a hosted endpoint, ask its operator for the UUID.
2. Query `<auth_module>.nonce(pubkey)` with the public key as a blob.
3. Sign the packed `[chain_uuid, module, method, params, nonce]` with the private key.
4. Call `<auth_module>.call(module, method, params, pubkey, signature)`.
5. Remove the single return wrap added by the auth module, keeping any tuple returned by the target intact.
6. Print the final call's logs, return value, spark hex, and reported sparks.

## Output contract

- Scripts print a single JSON object on stdout on success
- Usage and failure diagnostics go to stderr
- Returned Bobine values are normalized into tagged JSON:
  - `{ "type": "text", "value": "hello" }`
  - `{ "type": "bigint", "value": "42" }`
  - `{ "type": "array", "value": [...] }`
  - `{ "type": "record", "value": { "key": { "type": "null" } } }`
- `keygen.mjs` prints `{ "sigkey": "...", "pubkey": "..." }`

## Safety

- Do not echo private keys back to the user unless they explicitly ask for them
- Treat `sigkey` as sensitive
- Prefer a fresh inline spark by default; use `--spark-hex` only when you deliberately want to supply a one-off spark
- Surface HTTP and JSON-RPC errors instead of retrying blindly

## Troubleshooting

- `Missing required call arguments`: re-run with `--server`, `--module`, and `--method`. For signed calls, provide all four auth flags.
- `Unknown value type`: read `references/params.md`
- `Failed Turbine bob_execute request`: check the HTTP status, response body, and server URL.
- JSON-RPC `Invalid params`: check the arguments and use a fresh 32-byte spark; a previously submitted effort is rejected.
- `Invalid signature`: confirm the chain UUID and key pair. A concurrent call using the same key can also make the fetched nonce stale.
