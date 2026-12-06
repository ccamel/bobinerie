import { existsSync, readFileSync } from "node:fs"
import process from "node:process"
import { parseEnv } from "node:util"
import type { Packable } from "../packed/mod.ts"

export function loadEnv() {
  for (const file of [".env.local", ".env"]) {
    if (!existsSync(file)) continue
    const values = parseEnv(readFileSync(file, "utf8"))
    for (const [name, value] of Object.entries(values)) {
      process.env[name] ??= value
    }
  }
}

export function requireEnv(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`${name} is required`)
  return value
}

export function parse(texts: string[]): Packable[] {
  return texts.map((text) => {
    if (text === "null") return null
    if (text.startsWith("blob:")) return Uint8Array.fromHex(text.slice(5))
    if (text.startsWith("bigint:")) return BigInt(text.slice(7))
    if (text.startsWith("number:")) return Number(text.slice(7))
    if (text.startsWith("text:")) return text.slice(5)
    throw new Error("Unknown value type")
  })
}

export function jsonify(value: Packable): unknown {
  if (value === null) return { type: "null" }
  if (value instanceof Uint8Array) return { type: "blob", value: value.toHex() }
  if (typeof value === "bigint")
    return { type: "bigint", value: value.toString() }
  if (typeof value === "number")
    return { type: "number", value: value.toString() }
  if (typeof value === "string") return { type: "text", value }
  if (Array.isArray(value)) return { type: "array", value: value.map(jsonify) }
  return {
    type: "record",
    value: Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, jsonify(entry)]),
    ),
  }
}
