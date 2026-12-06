import { type Packable, Packed } from "../packed/mod.ts"

type RpcResponse = {
  jsonrpc: string
  id: number
  error?: { code: number; message: string; data?: unknown }
  result?: unknown
}

type Execution = { logs: string[]; result: Packable; sparks: bigint }

async function request(server: string, method: string, params: string[]) {
  const id = 1
  const response = await fetch(server, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
  })

  if (!response.ok) {
    throw new Error(`${method}: HTTP ${response.status} ${response.statusText}`)
  }

  const reply: RpcResponse = await response.json()
  if (reply?.jsonrpc !== "2.0" || reply.id !== id) {
    throw new Error(`${method}: invalid JSON-RPC response`)
  }
  if (reply.error) {
    throw new Error(
      `${method}: JSON-RPC ${reply.error.code}: ${reply.error.message}`,
      { cause: reply.error },
    )
  }
  if (typeof reply.result !== "string") {
    throw new Error(`${method}: expected a string result`)
  }
  return reply.result
}

export function createModule(
  server: string,
  code: Uint8Array,
  salt: Uint8Array,
  effort: Uint8Array,
): Promise<string> {
  return request(server, "bob_create", [
    code.toHex(),
    salt.toHex(),
    effort.toHex(),
  ])
}

export async function executeModule(
  server: string,
  module: string,
  method: string,
  params: Packable[],
  effort: Uint8Array,
): Promise<Execution> {
  const hex = await request(server, "bob_execute", [
    module,
    method,
    Packed.encode(params).toHex(),
    effort.toHex(),
  ])
  const proof = Packed.decode(
    Uint8Array.fromHex(hex),
  ) as Partial<Execution> | null
  if (
    !Array.isArray(proof?.logs) ||
    !proof.logs.every((log) => typeof log === "string") ||
    typeof proof.sparks !== "bigint" ||
    proof.result === undefined
  ) {
    throw new Error("bob_execute: invalid packed proof")
  }
  const { logs, result, sparks } = proof
  return { logs, result, sparks }
}
