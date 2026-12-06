import { DataTable, When } from "@cucumber/cucumber"
import { type Packable, Packed } from "../../../../libs/packed/mod.ts"
import { executeModule as executeOnTurbine } from "../../../../libs/turbine/mod.ts"
import { parseValueWithCommon, resolveVariableToken } from "../parsing.ts"
import { BobineWorld } from "../world.ts"

function parseParamValue(world: BobineWorld, token: string): Packable {
  const result = parseValueWithCommon(world, token, parseParamValue)
  if (result !== null) {
    return result as Packable
  }
  throw new Error(`Unknown value type: ${token}`)
}

function parseParams(world: BobineWorld, tokens: string[]): Packable[] {
  return tokens.map((token) => parseParamValue(world, token))
}

function parseParamsTable(world: BobineWorld, table: DataTable): Packable[] {
  const rows = table.raw()
  if (rows.length === 0) {
    return []
  }

  const tokens: string[] = []
  for (const row of rows) {
    if (row.length !== 1) {
      throw new Error("Param table must have exactly one column")
    }
    tokens.push(row[0])
  }

  return parseParams(world, tokens)
}

type ModuleExecution = {
  ok: boolean
  logs: string[]
  returned: Packable | null
  error?: string
}

async function executeModule(
  world: BobineWorld,
  moduleAddress: string,
  method: string,
  params: Packable[],
): Promise<ModuleExecution> {
  try {
    const { logs, result } = await executeOnTurbine(
      world.serverUrl,
      moduleAddress,
      method,
      params,
      world.nextSpark(),
    )
    return { ok: true, logs, returned: result }
  } catch (error) {
    return {
      ok: false,
      logs: [],
      returned: null,
      error: error instanceof Error ? error.message : String(error),
    }
  }
}

async function callContract(
  world: BobineWorld,
  contractName: string,
  method: string,
  params: Packable[],
): Promise<void> {
  const trimmedName = contractName.trim()
  const resolved = resolveVariableToken(world, trimmedName)
  const moduleAddress = resolved.found
    ? resolved.value
    : world.getProducedModuleAddress(trimmedName)

  if (typeof moduleAddress !== "string") {
    throw new Error(
      `Contract reference ${contractName} did not resolve to an address`,
    )
  }

  try {
    const parsed = await executeModule(world, moduleAddress, method, params)
    world.lastExecutionResult = {
      success: parsed.ok,
      logs: parsed.logs,
      returned: parsed.returned,
      error: parsed.error,
    }

    console.log(`✅ Executed ${method} on ${contractName}`)
    if (parsed.logs && Array.isArray(parsed.logs) && parsed.logs.length > 0) {
      console.log("   Logs:", parsed.logs.join(", "))
    }
  } catch (error) {
    world.lastExecutionResult = {
      success: false,
      logs: [],
      returned: null,
      error: String(error),
    }
    console.log(`❌ Execution failed: ${error}`)
  }
}

async function invokeContractThroughAuth(
  world: BobineWorld,
  contractName: string,
  method: string,
  params: Packable[],
): Promise<void> {
  if (!world.sessionKeys) {
    throw new Error("No session keys found")
  }

  const authModuleName = world.sessionKeys.authModuleName
  const authModuleAddress = world.getProducedModuleAddress(authModuleName)
  const trimmedName = contractName.trim()
  const resolved = resolveVariableToken(world, trimmedName)
  const contractAddress = resolved.found
    ? resolved.value
    : world.getProducedModuleAddress(trimmedName)

  if (typeof contractAddress !== "string") {
    throw new Error(
      `Contract reference ${contractName} did not resolve to an address`,
    )
  }

  try {
    const nonceResult = await executeModule(world, authModuleAddress, "nonce", [
      world.sessionKeys.publicKey,
    ])
    if (!nonceResult.ok || typeof nonceResult.returned !== "bigint") {
      throw new Error(nonceResult.error || "Failed to fetch nonce")
    }

    const message = Packed.encode([
      world.chainId,
      contractAddress,
      method,
      params,
      nonceResult.returned,
    ])

    const signature = new Uint8Array(
      await crypto.subtle.sign(
        "Ed25519",
        world.sessionKeys.privateKey,
        message,
      ),
    )

    const callResult = await executeModule(world, authModuleAddress, "call", [
      contractAddress,
      method,
      params,
      world.sessionKeys.publicKey,
      signature,
    ])

    if (
      callResult.ok &&
      (!Array.isArray(callResult.returned) || callResult.returned.length !== 1)
    ) {
      throw new Error("Ed25519 returned an invalid wrapped result")
    }
    world.lastExecutionResult = {
      success: callResult.ok,
      logs: callResult.logs,
      returned: callResult.ok ? (callResult.returned as Packable[])[0] : null,
      error: callResult.error,
    }

    console.log(`✅ Invoked ${method} on ${contractName} through auth`)
    if (callResult.logs.length > 0) {
      console.log("   Logs:", callResult.logs.join(", "))
    }
  } catch (error) {
    world.lastExecutionResult = {
      success: false,
      logs: [],
      returned: null,
      error: String(error),
    }
    console.log(`❌ Authenticated invocation failed: ${error}`)
  }
}

When(
  "I call {string} method {string}",
  async function (this: BobineWorld, contractName: string, method: string) {
    await callContract(this, contractName, method, [])
  },
)

When(
  "I invoke {string} method {string} through auth",
  { timeout: 60 * 1000 },
  async function (this: BobineWorld, contractName: string, method: string) {
    await invokeContractThroughAuth(this, contractName, method, [])
  },
)

When(
  "I invoke {string} method {string} through auth with param {string}",
  { timeout: 60 * 1000 },
  async function (
    this: BobineWorld,
    contractName: string,
    method: string,
    paramStr: string,
  ) {
    const trimmed = paramStr.trim()
    const params =
      !trimmed || trimmed === "[]" ? [] : parseParams(this, [trimmed])
    await invokeContractThroughAuth(this, contractName, method, params)
  },
)

When(
  "I invoke {string} method {string} through auth with params:",
  { timeout: 60 * 1000 },
  async function (
    this: BobineWorld,
    contractName: string,
    method: string,
    table: DataTable,
  ) {
    const params = parseParamsTable(this, table)
    await invokeContractThroughAuth(this, contractName, method, params)
  },
)

When(
  "I call {string} method {string} with param {string}",
  async function (
    this: BobineWorld,
    contractName: string,
    method: string,
    paramStr: string,
  ) {
    const trimmed = paramStr.trim()
    const params =
      !trimmed || trimmed === "[]" ? [] : parseParams(this, [trimmed])
    await callContract(this, contractName, method, params)
  },
)

When(
  "I call {string} method {string} with params:",
  async function (
    this: BobineWorld,
    contractName: string,
    method: string,
    table: DataTable,
  ) {
    const params = parseParamsTable(this, table)
    await callContract(this, contractName, method, params)
  },
)
