import {
  bigintref,
  bigints,
  blobref,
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

const DOMAIN = "bobine.token-fungible"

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

namespace owner$ {
  const OWNER_KEY = (): textref => texts.fromString(`${DOMAIN}/state/owner`)
  const ZERO_ADDRESS =
    "0000000000000000000000000000000000000000000000000000000000000000"

  export function get(): textref {
    const found = storage.get(OWNER_KEY())

    if (!found) return texts.fromString(ZERO_ADDRESS)

    return wraps.unwrap<textref>(found)
  }

  export function set(address: textref): void {
    storage.set(OWNER_KEY(), address)
  }

  export function assertUninitialized(): void {
    if (storage.get(OWNER_KEY())) {
      env.panic<void>(texts.fromString("Already initialized"))
      return
    }
  }
}

namespace amount$ {
  export function assertNonNegative(amount: bigintref): void {
    if (bigints.lt(amount, bigints.zero())) {
      env.panic<void>(texts.fromString("Invalid amount"))
      return
    }
  }
}

namespace balance$ {
  const BALANCE_KEY = (): textref => texts.fromString(`${DOMAIN}/state/balance`)

  export function get(address: textref): bigintref {
    const found = storage.get(tuples.create2(BALANCE_KEY(), address))

    if (!found) return bigints.zero()

    return wraps.unwrap<bigintref>(found)
  }

  export function set(address: textref, value: bigintref): void {
    storage.set(tuples.create2(BALANCE_KEY(), address), value)
  }

  export function credit(address: textref, amount: bigintref): void {
    amount$.assertNonNegative(amount)
    set(address, bigints.add(get(address), amount))
  }

  export function debit(address: textref, amount: bigintref): void {
    amount$.assertNonNegative(amount)
    const current = get(address)

    if (bigints.lt(current, amount)) {
      env.panic<void>(texts.fromString("Insufficient balance"))
      return
    }

    set(address, bigints.sub(current, amount))
  }
}

namespace allowance$ {
  const ALLOWANCE_KEY = (): textref =>
    texts.fromString(`${DOMAIN}/state/allowance`)

  export function get(owner: textref, spender: textref): bigintref {
    const found = storage.get(tuples.create3(ALLOWANCE_KEY(), owner, spender))

    if (!found) return bigints.zero()

    return wraps.unwrap<bigintref>(found)
  }

  export function set(
    owner: textref,
    spender: textref,
    value: bigintref,
  ): void {
    storage.set(tuples.create3(ALLOWANCE_KEY(), owner, spender), value)
  }

  export function approve(
    owner: textref,
    spender: textref,
    amount: bigintref,
  ): void {
    amount$.assertNonNegative(amount)
    const current = get(owner, spender)

    if (
      !bigints.eq(current, bigints.zero()) &&
      !bigints.eq(amount, bigints.zero())
    ) {
      env.panic<void>(
        texts.fromString("Must reset allowance to 0 before changing"),
      )
      return
    }

    set(owner, spender, amount)
  }

  export function spend(
    owner: textref,
    spender: textref,
    amount: bigintref,
  ): void {
    amount$.assertNonNegative(amount)
    const current = get(owner, spender)

    if (bigints.lt(current, amount)) {
      env.panic<void>(texts.fromString("Insufficient allowance"))
      return
    }

    set(owner, spender, bigints.sub(current, amount))
  }
}

namespace supply$ {
  const KEY = (): textref => texts.fromString(`${DOMAIN}/state/total_supply`)

  export function get(): bigintref {
    const found = storage.get(KEY())
    if (!found) return bigints.zero()
    return wraps.unwrap<bigintref>(found)
  }

  function set(value: bigintref): void {
    storage.set(KEY(), value)
  }

  export function inc(delta: bigintref): void {
    amount$.assertNonNegative(delta)
    set(bigints.add(get(), delta))
  }

  export function dec(delta: bigintref): void {
    amount$.assertNonNegative(delta)
    const current = get()
    if (bigints.lt(current, delta)) {
      env.panic<void>(texts.fromString("Insufficient supply"))
      return
    }
    set(bigints.sub(current, delta))
  }
}

namespace selfcheck$ {
  export function salt(creator: textref): blobref {
    return blobs.encode(tuples.create1(creator))
  }

  export function expected(creator: textref): textref {
    const code = modules.load(modules.self())
    const preimage = blobs.encode(tuples.create2(code, salt(creator)))
    return blobs.toBase16(sha256.digest(preimage))
  }

  export function assert(creator: textref): void {
    const module = expected(creator)

    if (!texts.equals(modules.self(), module)) {
      env.panic<void>(texts.fromString("Invalid module creator"))
      return
    }
  }
}

namespace token$ {
  export function init(creator: textref): void {
    owner$.assertUninitialized()
    selfcheck$.assert(creator)
    owner$.set(creator)
  }

  function assertOwner(caller: textref): void {
    if (!texts.equals(caller, owner$.get())) {
      env.panic<void>(texts.fromString("Unauthorized"))
      return
    }
  }

  export function mint(
    caller: textref,
    target: textref,
    amount: bigintref,
  ): void {
    assertOwner(caller)
    balance$.credit(target, amount)
    supply$.inc(amount)
  }

  export function approve(
    owner: textref,
    spender: textref,
    amount: bigintref,
  ): void {
    allowance$.approve(owner, spender, amount)
  }

  export function transferFrom(
    spender: textref,
    owner: textref,
    target: textref,
    amount: bigintref,
  ): void {
    allowance$.spend(owner, spender, amount)
    balance$.debit(owner, amount)
    balance$.credit(target, amount)
  }

  export function burn(owner: textref, amount: bigintref): void {
    balance$.debit(owner, amount)
    supply$.dec(amount)
  }

  export function transfer(
    owner: textref,
    target: textref,
    amount: bigintref,
  ): void {
    balance$.debit(owner, amount)
    balance$.credit(target, amount)
  }
}

/**
 * Clone this module (same code) and set `creator` as the new module creator.
 *
 * This returns the address/id of the newly created module.
 *
 * @param creator The address that will be stored as the owner when the cloned module is initialized.
 * @returns The new module address/id.
 */
export function clone(creator: textref): textref {
  const code = modules.load(modules.self())
  return modules.create(code, selfcheck$.salt(creator))
}

/**
 * Initialize the token instance.
 *
 * This function is intended to be called once, right after deployment.
 * It performs a deterministic self-check to ensure the module address matches
 * the code + creator tuple, then stores the owner.
 *
 * @param creator The address that becomes the token owner (allowed to mint).
 * @throws Error("Invalid module creator") if the deterministic self-check fails.
 */
export function init(creator: textref): void {
  token$.init(creator)
}

/**
 * Read the token balance of an address.
 *
 * @param target Address to query.
 * @returns Current balance (0 if absent).
 */
export function balance(target: textref): bigintref {
  return balance$.get(target)
}

/**
 * Mint tokens to an address.
 *
 * Only the token owner can mint. The caller is derived from the provided session.
 * This increases both the recipient balance and the total supply.
 *
 * @param session A valid session whose verified identity is the caller.
 * @param target Recipient address.
 * @param amount Non-negative amount to mint.
 * @throws Error("Invalid session") if the session is not verified.
 * @throws Error("Unauthorized") if the caller is not the owner.
 */
export function mint(
  session: tupleref,
  target: textref,
  amount: bigintref,
): void {
  const caller = session$.assert(session)
  token$.mint(caller, target, amount)
}

/**
 * Read the total token supply.
 *
 * @returns Total supply (0 if absent).
 */
export function total_supply(): bigintref {
  return supply$.get()
}

/**
 * Read the remaining allowance from an owner to a spender.
 *
 * @param owner Address that granted the allowance.
 * @param spender Address allowed to spend.
 * @returns Remaining allowance (0 if absent).
 */
export function allowance(owner: textref, spender: textref): bigintref {
  return allowance$.get(owner, spender)
}

/**
 * Set the allowance for a spender.
 *
 * The caller (derived from the session) becomes the allowance owner.
 * This uses a reset-to-zero safety rule: changing a non-zero allowance to another
 * non-zero value is rejected. Set it to 0 first, then set the new value.
 *
 * @param session A valid session whose verified identity is the caller (owner).
 * @param spender Address allowed to spend.
 * @param amount New non-negative allowance amount.
 * @throws Error("Invalid session") if the session is not verified.
 * @throws Error("Must reset allowance to 0 before changing") if the safety rule is violated.
 */
export function approve(
  session: tupleref,
  spender: textref,
  amount: bigintref,
): void {
  const caller = session$.assert(session)
  token$.approve(caller, spender, amount)
}

/**
 * Transfer tokens on behalf of an owner, consuming allowance.
 *
 * The caller (derived from the session) is the spender.
 * This decreases the allowance (owner -> spender) and moves balance from owner to target.
 *
 * @param session A valid session whose verified identity is the spender.
 * @param owner Address whose funds are moved.
 * @param target Recipient address.
 * @param amount Non-negative amount to transfer.
 * @throws Error("Invalid session") if the session is not verified.
 * @throws Error("Insufficient allowance") if allowance is smaller than amount.
 * @throws Error("Insufficient balance") if owner's balance is smaller than amount.
 */
export function transfer_from(
  session: tupleref,
  owner: textref,
  target: textref,
  amount: bigintref,
): void {
  const spender = session$.assert(session)
  token$.transferFrom(spender, owner, target, amount)
}

/**
 * Burn tokens from the caller.
 *
 * The caller is derived from the provided session.
 * This decreases both the caller balance and the total supply.
 *
 * @param session A valid session whose verified identity is the caller.
 * @param amount Non-negative amount to burn.
 * @throws Error("Invalid session") if the session is not verified.
 * @throws Error("Insufficient balance") if balance is smaller than amount.
 */
export function burn(session: tupleref, amount: bigintref): void {
  const caller = session$.assert(session)
  token$.burn(caller, amount)
}

/**
 * Transfer tokens from the caller to a target.
 *
 * The caller is derived from the provided session.
 * This moves balance from caller to target.
 *
 * @param session A valid session whose verified identity is the caller.
 * @param target Recipient address.
 * @param amount Non-negative amount to transfer.
 * @throws Error("Invalid session") if the session is not verified.
 * @throws Error("Insufficient balance") if caller balance is smaller than amount.
 */
export function transfer(
  session: tupleref,
  target: textref,
  amount: bigintref,
): void {
  const caller = session$.assert(session)
  token$.transfer(caller, target, amount)
}
