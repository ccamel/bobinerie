import assert from "node:assert/strict"
import { createKernel } from "unkernel"

const timer = setTimeout(() => {
  console.error("L’Établi smoke test timed out")
  process.exit(1)
}, 90_000)
const vm = await createKernel({
  distro: "out/etabli/etabli.erofs",
  memoryMiB: 1024,
  worker: true,
})

try {
  const tty = await vm.spawn("/usr/local/bin/etabli", [], { user: "root" })
  const decoder = new TextDecoder()
  const modulePrompt = /[a-f0-9]{8}@http:\/\/127\.0\.0\.1:8080:~#/
  const commands = [
    [
      /http:\/\/127\.0\.0\.1:8080:~#/,
      () => {
        const address = output.match(/^say-my-name {2}([a-f0-9]{64})\r?$/m)?.[1]
        assert.ok(address, "say-my-name was not preloaded")
        return `u ${address}`
      },
    ],
    [modulePrompt, () => "c say_my_name text:Alice"],
    [
      new RegExp(`Hello, Alice![\\s\\S]*${modulePrompt.source}`),
      () => "c say_my_name text:Bob",
    ],
  ]
  let output = ""
  for await (const chunk of tty.output) {
    process.stdout.write(chunk)
    output += decoder.decode(chunk, { stream: true })
    if (output.includes("RpcError:")) assert.fail(output)
    if (commands.length === 0) {
      if (/Hello, Bob!\r?\nAlice\r?\n/.test(output)) break
      continue
    }
    const [ready, next] = commands[0]
    if (!ready.test(output)) continue
    commands.shift()
    const command = next()
    output = ""
    await tty.write(`${command}\r`)
  }
  assert.match(output, /Hello, Bob!\r?\nAlice\r?\n/)
} finally {
  vm.stop()
  clearTimeout(timer)
}
