import process from "node:process"
import { jsonify, loadEnv, parse, requireEnv } from "../../libs/cli/mod.ts"
import { generate } from "../../libs/effort/mod.ts"
import { executeModule } from "../../libs/turbine/mod.ts"

loadEnv()

const [module, method, ...params] = process.argv.slice(2)

const { logs, result } = await executeModule(
  requireEnv("SERVER"),
  module,
  method,
  parse(params),
  await generate(10n ** 6n),
)

for (const log of logs) console.log(log)
console.log(jsonify(result))
