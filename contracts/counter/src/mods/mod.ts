import {
  bigintref,
  bigints,
  blobs,
  env,
  modules,
  sha256,
  storage,
  textref,
  texts,
  tupleref,
  tuples,
  wraps,
} from "@hazae41/stdbob"

const DOMAIN = "bobine.counter"

namespace session$ {
  const VERIFY_METHOD = (): textref => texts.fromString("verify")

  export function addressOf(session: tupleref): textref {
    return blobs.toBase16(sha256.digest(blobs.encode(session)))
  }

  export function assert(session: tupleref): textref {
    const module = wraps.unwrap<textref>(tuples.get(session, 0))
    const verified = wraps.unwrap<bool>(
      modules.call(module, VERIFY_METHOD(), tuples.create1(session)),
    )

    if (!verified)
      return env.panic<textref>(texts.fromString("Invalid session"))

    return addressOf(session)
  }
}

namespace counter$ {
  const KEY_PREFIX = (): textref => texts.fromString(`${DOMAIN}/state/counter/`)

  function key(address: textref): textref {
    return texts.concat(KEY_PREFIX(), address)
  }

  export function read(address: textref): bigintref {
    const value = storage.get(key(address))
    if (!value) return bigints.zero()

    const text = wraps.unwrap<textref>(value)
    return bigints.fromBase10(text)
  }

  function write(address: textref, value: bigintref): void {
    storage.set(key(address), bigints.toBase10(value))
  }

  export function increment(address: textref): bigintref {
    const next = bigints.inc(read(address))
    write(address, next)
    return next
  }

  export function reset(address: textref): bigintref {
    const zero = bigints.zero()
    write(address, zero)
    return zero
  }
}

/**
 * Atomically increments the counter for the caller.
 *
 * @param session Session tupleref [ed25519_module_address, pubkey]
 * @returns Incremented counter value
 */
export function add(session: tupleref): bigintref {
  const caller = session$.assert(session)
  return counter$.increment(caller)
}

/**
 * Read the caller counter value.
 *
 * @param session Session tupleref [ed25519_module_address, pubkey]
 * @returns Counter value
 */
export function value(session: tupleref): bigintref {
  const caller = session$.assert(session)
  return counter$.read(caller)
}

/**
 * Reset the caller counter to zero.
 *
 * @param session Session tupleref [ed25519_module_address, pubkey]
 * @returns Reset counter value
 */
export function reset(session: tupleref): bigintref {
  const caller = session$.assert(session)
  return counter$.reset(caller)
}
