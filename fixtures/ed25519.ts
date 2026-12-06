/*
 * From hazae41/openbob@6e4b602b9517873dbe3a075f7698f42bdd7d85a2
 * (mods/ed25519), with storage reads adapted to stdbob's wrapref ABI.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
import {
  bigintref,
  bigints,
  blobref,
  blobs,
  ed25519,
  env,
  modules,
  pointers,
  storage,
  textref,
  texts,
  tupleref,
  tuples,
  wraps,
} from "@hazae41/stdbob"

const sessions = new Set<i32>()
const nonceKey = (pubkey: blobref): tupleref =>
  tuples.create2(texts.fromString("nonce"), pubkey)

export function verify(session: externref): bool {
  return sessions.has(pointers.numerize<externref>(session))
}

export function nonce(pubkey: blobref): bigintref {
  const found = storage.get<tupleref>(nonceKey(pubkey))
  return found ? wraps.unwrap<bigintref>(found) : bigints.zero()
}

export function call(
  module: textref,
  method: textref,
  params: tupleref,
  pubkey: blobref,
  signature: blobref,
): externref {
  const current = nonce(pubkey)
  const message = blobs.encode(
    tuples.create5(env.uuid(), module, method, params, current),
  )

  if (!ed25519.verify(pubkey, signature, message) && env.mode === 1)
    return env.panic<externref>(texts.fromString("Invalid signature"))

  storage.set<tupleref, bigintref>(nonceKey(pubkey), bigints.inc(current))

  const session = tuples.create2(modules.self(), pubkey)
  sessions.add(pointers.numerize<tupleref>(session))

  return modules.call(
    module,
    method,
    tuples.concat(tuples.create1(session), params),
  )
}
