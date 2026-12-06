# Runtime and env

## Reference links

- Concept overview: <https://www.bobine.tech/>
- Bobine project: <https://github.com/hazae41/bobine>
- Standard libraries for Bobine WebAssembly VM: <https://github.com/hazae41/stdbob>
- Turbine server: <https://github.com/hazae41/turbine>
- OpenBob Ed25519 auth module: <https://github.com/hazae41/openbob/tree/6e4b602b9517873dbe3a075f7698f42bdd7d85a2/mods/ed25519>
- Packed wire format: <https://github.com/hazae41/webpack>

## Key generation

```bash
node ./scripts/keygen.mjs
```

This prints:

```json
{
  "sigkey": "<pkcs8-hex>",
  "pubkey": "<spki-hex>"
}
```

## Call interface

Use one command for Bobine interactions. The script sends `bob_execute` as JSON-RPC 2.0 with packed hex params to the Turbine HTTP URL you provide.

```bash
node ./scripts/call_bobine.mjs \
  --server http://localhost:8080 \
  --module <target-module> \
  --method <target-method> \
  [--param <typed-param>]... \
  [--auth-module <ed25519-module>] \
  [--sigkey <private-ed25519-pkcs8-hex>] \
  [--pubkey <public-ed25519-spki-hex>] \
  [--chain <turbine-chain-uuid>] \
  [--spark-effort <target>] \
  [--spark-hex <single-spark-hex>]
```

Required for every call:

- `--server`
- `--module`
- `--method`

Required only for signed calls:

- `--auth-module`
- `--sigkey`
- `--pubkey`
- `--chain`: the `uuid` string in the Turbine host's `data/config.json`. If Turbine was started with a custom data directory, read `config.json` there instead. For example, on the host: `node -p 'require("./data/config.json").uuid'`. For a hosted endpoint, ask the operator for its UUID.

Optional spark controls:

- `--spark-effort`
  - default inline target: `1048576`; applies to every request without explicit effort
- `--spark-hex`
  - 32 bytes (64 hex digits), used only for the final call
  - a signed call generates a separate spark for the preceding nonce lookup; `--spark-effort` still applies to that lookup
  - Turbine rejects a spark it has already seen

## Script outputs

Success output is JSON:

```json
{
  "logs": ["..."],
  "returned": { "type": "text", "value": "ok" },
  "sparkHex": "abcd...",
  "reportedSparks": "1"
}
```

`reportedSparks` is the final proof record's `sparks` value as a decimal string. `sparkHex` and `logs` also describe the final call, not the nonce lookup. For signed calls, `returned` wraps the target value in its JSON type tag after removing the single outer auth return; target tuples remain tagged arrays.

## Failure modes

- Missing required CLI args: immediate usage error
- Invalid param syntax: parser error before network call
- Non-2xx HTTP status: error includes status and response body
- JSON-RPC errors (even on HTTP 200): stderr includes the error code and server message. `Invalid params` can mean a duplicate spark. `Invalid signature` can mean a wrong UUID, mismatched key pair, or stale nonce from a concurrent call with the same key.
- No retries: check the server error and whether a previous request completed before resubmitting.

## Performance notes

- Automatic spark generation is CPU-bound
- The default behavior is to generate fresh effort inline per request: one request for an unsigned call and two for a signed call.
