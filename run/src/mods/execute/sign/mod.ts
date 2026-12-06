import process from "node:process"
import { jsonify, loadEnv, parse, requireEnv } from "../../../libs/cli/mod.ts"
import { generate } from "../../../libs/effort/mod.ts"
import { type Packable, Packed } from "../../../libs/packed/mod.ts"
import { executeModule } from "../../../libs/turbine/mod.ts"

loadEnv()

const server = requireEnv("SERVER")
const chain = requireEnv("CHAIN")

async function execute(module: string, method: string, params: Packable[]) {
  const { logs, result } = await executeModule(
    server,
    module,
    method,
    params,
    await generate(2n ** 20n),
  )

  for (const log of logs) console.error(log)
  return result
}

const [ed25519, module, method, ...params] = process.argv.slice(2)

const sigkeyAsBytes = Uint8Array.fromHex(requireEnv("SIGKEY"))
const pubkeyAsBytes = Uint8Array.fromHex(requireEnv("PUBKEY"))
const values = parse(params)

const sigkey = await crypto.subtle.importKey(
  "pkcs8",
  sigkeyAsBytes,
  "Ed25519",
  false,
  ["sign"],
)

const nonce = await execute(ed25519, "nonce", [pubkeyAsBytes])
if (typeof nonce !== "bigint") throw new Error("Expected an OpenBob nonce")

const message = Packed.encode([chain, module, method, values, nonce])

const signature = new Uint8Array(
  await crypto.subtle.sign("Ed25519", sigkey, message),
)

const returned = await execute(ed25519, "call", [
  module,
  method,
  values,
  pubkeyAsBytes,
  signature,
])

if (!Array.isArray(returned) || returned.length !== 1) {
  throw new Error("Expected a wrapped OpenBob call result")
}
process.stdout.write(`${JSON.stringify(jsonify(returned[0]))}\n`)
