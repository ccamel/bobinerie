import { createPrivateKey, randomUUID, sign } from "node:crypto"

import { generateSpark } from "./effort.mjs"
import { bytesToHex, hexToBytes } from "./hex.mjs"
import { jsonify, pack, unpack } from "./packed.mjs"

const DEFAULT_SPARK_EFFORT = 1048576n

async function loadSpark({ sparkHex, sparkEffort }) {
  if (sparkHex !== undefined) {
    if (!/^[0-9a-f]{64}$/i.test(sparkHex))
      throw new Error("--spark-hex must contain exactly 32 bytes of hex")
    return sparkHex.toLowerCase()
  }

  return bytesToHex(await generateSpark(sparkEffort ?? DEFAULT_SPARK_EFFORT))
}

async function decodeError(response) {
  try {
    return await response.text()
  } catch {
    return "<unreadable response body>"
  }
}

async function executeProof(module, method, params, options) {
  const server = new URL(options.server)
  const sparkHex = await loadSpark(options)
  const id = randomUUID()
  const response = await fetch(server, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id,
      method: "bob_execute",
      params: [module, method, bytesToHex(pack(params)), sparkHex],
    }),
  })

  if (!response.ok) {
    const details = await decodeError(response)
    throw new Error(
      `Failed Turbine bob_execute request (${response.status} ${response.statusText}): ${details}`,
    )
  }

  const rpc = await response.json()
  if (rpc?.jsonrpc !== "2.0" || rpc.id !== id)
    throw new Error("Unexpected Turbine JSON-RPC response")

  if (rpc.error) {
    const { code, message, data } = rpc.error
    const details = data === undefined ? "" : `: ${JSON.stringify(data)}`
    throw new Error(
      `Turbine ${module}.${method} failed (${code}): ${message}${details}`,
    )
  }

  if (typeof rpc.result !== "string")
    throw new Error("Turbine bob_execute did not return packed proof hex")

  const proof = unpack(hexToBytes(rpc.result))
  if (
    !Array.isArray(proof?.logs) ||
    proof.logs.some((log) => typeof log !== "string") ||
    typeof proof.sparks !== "bigint" ||
    !Object.hasOwn(proof, "result")
  )
    throw new Error("Unexpected Turbine proof record")

  return {
    logs: proof.logs,
    result: proof.result,
    sparks: proof.sparks,
    sparkHex,
  }
}

function formatResult(proof, returned) {
  return {
    logs: proof.logs,
    returned: jsonify(returned),
    sparkHex: proof.sparkHex,
    reportedSparks: proof.sparks.toString(),
  }
}

export async function execute(module, method, params, options) {
  const proof = await executeProof(module, method, params, options)
  return formatResult(proof, proof.result)
}

function importEd25519PrivateKey(privateKeyHex) {
  return createPrivateKey({
    key: hexToBytes(privateKeyHex),
    format: "der",
    type: "pkcs8",
  })
}

export async function signEd25519Call(
  authModule,
  targetModule,
  method,
  params,
  privateKeyHex,
  publicKeyHex,
  options,
) {
  const { chain, server, sparkEffort } = options
  if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(chain))
    throw new Error("--chain must be the UUID from Turbine's config.json")

  const privateKey = importEd25519PrivateKey(privateKeyHex)
  const publicKey = hexToBytes(publicKeyHex)

  const nonceProof = await executeProof(authModule, "nonce", [publicKey], {
    server,
    sparkEffort,
  })
  const nonce = nonceProof.result
  if (typeof nonce !== "bigint")
    throw new Error("Auth module nonce did not return a bigint")

  const message = pack([chain, targetModule, method, params, nonce])

  const signature = sign(null, message, privateKey)

  const proof = await executeProof(
    authModule,
    "call",
    [targetModule, method, params, publicKey, signature],
    options,
  )
  if (!Array.isArray(proof.result) || proof.result.length !== 1)
    throw new Error("Expected one outer wrap from the Ed25519 auth module")

  return formatResult(proof, proof.result[0])
}
