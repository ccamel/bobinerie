import { readdir, readFile } from "node:fs/promises"
import { RpcWorkerClient } from "@hazae41/bobine"
import { Packed } from "@hazae41/webpack"

const worker = await RpcWorkerClient.spawn("/etabli")
const salt = Packed.encode([])

try {
  const files = (await readdir("/etabli/contracts")).sort()
  for (const file of files) {
    const code = await readFile(`/etabli/contracts/${file}`)
    const address = await worker.create(code, salt)
    console.log(`${file.slice(0, -5).padEnd(14)}  ${address}`)
  }
} finally {
  worker.worker.terminate()
}
