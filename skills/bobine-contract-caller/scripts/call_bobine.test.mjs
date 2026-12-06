import assert from "node:assert/strict"
import { execFile } from "node:child_process"
import { generateKeyPairSync, verify } from "node:crypto"
import { once } from "node:events"
import { createServer } from "node:http"
import { test } from "node:test"
import { fileURLToPath } from "node:url"
import { promisify } from "node:util"

import { pack, unpack } from "./lib/packed.mjs"

const run = promisify(execFile)
const script = fileURLToPath(new URL("./call_bobine.mjs", import.meta.url))

async function call(t, respond, args) {
  const server = createServer(async (request, response) => {
    const chunks = []
    for await (const chunk of request) chunks.push(chunk)
    const rpc = JSON.parse(Buffer.concat(chunks).toString())
    response.setHeader("content-type", "application/json")
    response.end(
      JSON.stringify({ jsonrpc: "2.0", id: rpc.id, ...respond(rpc) }),
    )
  })
  server.listen(0, "127.0.0.1")
  t.after(() => server.close())
  await once(server, "listening")
  return run(
    process.execPath,
    [script, "--server", `http://127.0.0.1:${server.address().port}`, ...args],
    { timeout: 5000 },
  )
}

test("Webpack 1.0.1 wire vectors use big-endian lengths and floats", () => {
  const tuple = [null, 3.25, Uint8Array.of(0xca, 0xfe), "é", -258n, 0n]
  const hex =
    "0500000006" +
    "00" +
    "01400a000000000000" +
    "0200000002cafe" +
    "0300000002c3a9" +
    "0401000000020102" +
    "04000000000100"
  assert.equal(Buffer.from(pack(tuple)).toString("hex"), hex)
  assert.deepEqual(unpack(Uint8Array.from(Buffer.from(hex, "hex"))), tuple)

  const recordHex = "0600000001" + "00000002c3a9" + "030000000178"
  assert.equal(Buffer.from(pack({ é: "x" })).toString("hex"), recordHex)
  assert.deepEqual(Object.entries(unpack(Buffer.from(recordHex, "hex"))), [
    ["é", "x"],
  ])
})

test("signed CLI calls use separate effort and preserve a singleton target tuple", async (t) => {
  const chain = "ccca39fe-114b-47b6-af2e-2d72d6753c23"
  const finalSpark = "cd".repeat(32)
  const { privateKey, publicKey } = generateKeyPairSync("ed25519")
  const sigkey = privateKey
    .export({ format: "der", type: "pkcs8" })
    .toString("hex")
  const pubkey = publicKey.export({ format: "der", type: "spki" })
  const requests = []
  const { stdout } = await call(
    t,
    (rpc) => {
      requests.push(rpc)
      const proof =
        rpc.params[1] === "nonce"
          ? { logs: ["nonce lookup"], result: 5n, sparks: 17n }
          : { logs: ["contract ran"], result: [[29n]], sparks: 900n }
      return { result: Buffer.from(pack(proof)).toString("hex") }
    },
    [
      "--module",
      "target",
      "--method",
      "action",
      "--param",
      "number:3.25",
      "--auth-module",
      "auth",
      "--sigkey",
      sigkey,
      "--pubkey",
      pubkey.toString("hex"),
      "--chain",
      chain,
      "--spark-effort",
      "1",
      "--spark-hex",
      finalSpark,
    ],
  )

  assert.deepEqual(
    requests.map(({ jsonrpc, method, params }) => [
      jsonrpc,
      method,
      ...params.slice(0, 2),
    ]),
    [
      ["2.0", "bob_execute", "auth", "nonce"],
      ["2.0", "bob_execute", "auth", "call"],
    ],
  )
  const [nonceRequest, signedRequest] = requests
  assert.match(nonceRequest.params[3], /^[0-9a-f]{64}$/)
  assert.notEqual(nonceRequest.params[3], finalSpark)
  assert.equal(signedRequest.params[3], finalSpark)
  const [nonceKey] = unpack(Buffer.from(nonceRequest.params[2], "hex"))
  assert.deepEqual(nonceKey, pubkey)
  const [target, method, params, key, signature] = unpack(
    Buffer.from(signedRequest.params[2], "hex"),
  )
  assert.deepEqual(
    [target, method, params, key],
    ["target", "action", [3.25], pubkey],
  )
  assert.equal(
    verify(
      null,
      pack([chain, target, method, params, 5n]),
      publicKey,
      signature,
    ),
    true,
  )
  assert.deepEqual(JSON.parse(stdout), {
    logs: ["contract ran"],
    returned: { type: "array", value: [{ type: "bigint", value: "29" }] },
    sparkHex: finalSpark,
    reportedSparks: "900",
  })
})

test("an HTTP 200 JSON-RPC error fails the CLI without emitting success JSON", async (t) => {
  const error = { code: -32602, message: "Invalid params" }
  await assert.rejects(
    call(t, () => ({ error }), [
      "--module",
      "target",
      "--method",
      "action",
      "--spark-hex",
      "ab".repeat(32),
    ]),
    {
      code: 1,
      stdout: "",
      stderr: /target\.action failed \(-32602\): Invalid params/,
    },
  )
})
