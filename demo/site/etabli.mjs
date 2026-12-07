import { FitAddon } from "./vendor/addon-fit.mjs"
import { checkSupport, createKernel } from "./vendor/unkernel/web.mjs"
import { Terminal } from "./vendor/xterm.mjs"

const status = document.querySelector("#status")
const surface = document.querySelector("#terminal")
const palette = getComputedStyle(surface)
const terminal = new Terminal({
  cursorBlink: true,
  theme: {
    background: palette.backgroundColor,
    foreground: palette.color,
    cursor: "#d8c6a2",
    yellow: "#d3bc89",
    brightYellow: "#e5d1a5",
    green: "#a7ad92",
    brightGreen: "#c5cbb0",
  },
})
const fit = new FitAddon()
terminal.loadAddon(fit)
terminal.open(surface)
new ResizeObserver(() => fit.fit()).observe(surface)
fit.fit()

let vm
try {
  const support = await checkSupport()
  if (!support.ok) {
    throw new Error(
      "This browser cannot boot Unkernel. Try a recent Chrome or Edge with WebAssembly JSPI.",
    )
  }
  vm = await createKernel({
    distro: new URL("./etabli.erofs", import.meta.url).href,
    memoryMiB: 1024,
    worker: true,
  })
  const session = await vm.spawn("/usr/local/bin/etabli", [], {
    user: "root",
    cols: terminal.cols,
    rows: terminal.rows,
  })
  const output = session.output.pipeTo(
    new WritableStream({
      write: (bytes) =>
        new Promise((resolve) => terminal.write(bytes, resolve)),
    }),
  )
  const input = terminal.onData((data) => {
    session.write(data).catch(console.error)
  })
  const resize = terminal.onResize(({ cols, rows }) => {
    session.resize(cols, rows)
  })
  status.textContent = "Local guest · No external network"
  terminal.focus()
  try {
    await output
  } finally {
    input.dispose()
    resize.dispose()
  }
  const end = await session.ended
  status.textContent =
    end.type === "exit" && end.code === 0
      ? "Session ended. Reload for a clean bench."
      : "Session ended with an error. See the terminal, then reload to retry."
} catch (error) {
  status.textContent = "Could not start L’Établi."
  terminal.writeln(String(error))
} finally {
  vm?.stop()
}
