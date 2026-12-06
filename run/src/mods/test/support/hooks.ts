import { spawn } from "node:child_process"
import { once } from "node:events"
import { mkdtemp, readFile, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { After, Before, Status } from "@cucumber/cucumber"
import { BOBINE_PORT, BobineWorld } from "./world.ts"

const TURBINE_ENTRY = fileURLToPath(import.meta.resolve("@hazae41/turbine"))

/**
 * Start a fresh Bobine instance for each scenario
 */
Before(
  { timeout: 30000 },
  async function (this: BobineWorld, { pickle, gherkinDocument }) {
    this.reset()
    const featureName = gherkinDocument?.feature?.name ?? "Unknown feature"
    console.log(`📽️ Scenario starting: ${featureName} / ${pickle.name}`)
    console.log(`🚀 Starting Turbine on port ${BOBINE_PORT}...`)

    this.dataDir = await mkdtemp(join(tmpdir(), "bobinerie-"))
    const turbine = spawn(
      "deno",
      [
        "run",
        "-A",
        TURBINE_ENTRY,
        "serve",
        this.dataDir,
        `--port=${BOBINE_PORT}`,
        "--dev",
      ],
      { stdio: "pipe", detached: true },
    )
    this.bobineProcess = turbine

    const spawned = once(turbine, "spawn")
    if (this.bobineProcess.stdout) {
      this.bobineProcess.stdout.on("data", (data) => {
        console.log(`[Bobine] ${data.toString().trim()}`)
      })
    }

    if (this.bobineProcess.stderr) {
      this.bobineProcess.stderr.on("data", (data) => {
        console.log(`[Bobine] ${data.toString().trim()}`)
      })
    }
    await spawned
    await waitForBobine(this.serverUrl, turbine)
    const config = await readFile(join(this.dataDir, "config.json"), "utf8")
    this.chainId = JSON.parse(config).uuid

    console.log(`✅ Turbine ready (pid: ${turbine.pid})`)
  },
)

/**
 * Stop Bobine instance after each scenario
 */
After(async function (this: BobineWorld, { pickle, result }) {
  if (result?.status === Status.FAILED) {
    console.log(`❌ Scenario failed: ${pickle.name}`)
    if (this.lastExecutionResult?.error) {
      console.log(`   Error: ${this.lastExecutionResult.error}`)
    }
  } else if (result?.status === Status.PASSED) {
    console.log(`✅ Scenario passed: ${pickle.name}`)
  }

  console.log("⚪️ Stopping Bobine instance...")
  await stopBobineProcess(this)
  console.log("✅ Bobine instance stopped")
  if (this.dataDir) await rm(this.dataDir, { recursive: true, force: true })
  const sparkUsage = this.getSparkUsage()
  console.log(`💨 Sparks consumed: ${sparkUsage.used}/${sparkUsage.total}`)
})

async function waitForBobine(
  url: string,
  turbine: NonNullable<BobineWorld["bobineProcess"]>,
): Promise<void> {
  const timeoutMs = 25000
  const startTime = Date.now()
  const checkInterval = 100

  while (Date.now() - startTime < timeoutMs) {
    if (turbine.exitCode !== null || turbine.signalCode !== null) {
      throw new Error(
        `Turbine exited: ${turbine.exitCode ?? turbine.signalCode}`,
      )
    }
    try {
      const response = await fetch(url, {
        method: "GET",
        signal: AbortSignal.timeout(1000),
      })

      if (response.ok && (await response.text()) === "Yes it works") {
        return
      }
    } catch (_error) {
      // ignore and retry
    }

    await new Promise((resolve) => setTimeout(resolve, checkInterval))
  }

  throw new Error(`Turbine did not start within ${timeoutMs}ms`)
}

async function stopBobineProcess(world: BobineWorld): Promise<void> {
  const bobineProcess = world.bobineProcess
  if (!bobineProcess) {
    return
  }

  if (
    !bobineProcess.pid ||
    bobineProcess.exitCode !== null ||
    bobineProcess.signalCode !== null
  ) {
    cleanupBobineStreams(world)
    return
  }

  const exited = once(bobineProcess, "exit")
  terminateBobineProcessGroup(world, "SIGTERM")

  const killTimer = setTimeout(() => {
    if (world.bobineProcess && world.bobineProcess.exitCode === null) {
      terminateBobineProcessGroup(world, "SIGKILL")
    }
  }, 5000)
  killTimer.unref()

  try {
    await exited
  } finally {
    clearTimeout(killTimer)
    cleanupBobineStreams(world)
  }
}

function cleanupBobineStreams(world: BobineWorld): void {
  if (!world.bobineProcess) {
    return
  }
  world.bobineProcess.stdout?.removeAllListeners()
  world.bobineProcess.stderr?.removeAllListeners()
  world.bobineProcess.stdout?.destroy()
  world.bobineProcess.stderr?.destroy()
  world.bobineProcess = undefined
}

function terminateBobineProcessGroup(
  world: BobineWorld,
  signal: NodeJS.Signals,
): void {
  if (!world.bobineProcess) {
    return
  }
  const { pid } = world.bobineProcess
  if (!pid) {
    return
  }
  try {
    process.kill(-pid, signal)
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ESRCH") {
      return
    }
    throw error
  }
}
