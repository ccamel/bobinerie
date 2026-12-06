import { readFileSync } from "node:fs"
import process from "node:process"
import { loadEnv, parse, requireEnv } from "../../libs/cli/mod.ts"
import { generate } from "../../libs/effort/mod.ts"
import { Packed } from "../../libs/packed/mod.ts"
import { createModule } from "../../libs/turbine/mod.ts"

loadEnv()

const [file, ...params] = process.argv.slice(2)

const codeAsBytes = readFileSync(file)
const saltAsBytes = Packed.encode(parse(params))

const effortAsBytes = await generate(codeAsBytes.length + saltAsBytes.length)

console.log(
  await createModule(
    requireEnv("SERVER"),
    codeAsBytes,
    saltAsBytes,
    effortAsBytes,
  ),
)
