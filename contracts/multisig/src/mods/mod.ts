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

const DOMAIN = "bobine.multisig"
const CPES_VERSION_U32: u32 = 1

const VERSION = (): bigintref => bigints.one()
const DOMAIN_TAG = (suffix: string): textref =>
  texts.fromString(`${DOMAIN}/${suffix}`)

const STATUS_OPEN = (): bigintref => bigints.zero()
const STATUS_EXECUTED = (): bigintref => bigints.one()
const STATUS_CLOSED = (): bigintref => bigints.two()

const UPDATE_POLICY_METHOD = (): textref => texts.fromString("update_policy")
const ZERO_SEPARATOR = (): blobref => {
  const bytes = new Uint8Array(1)
  bytes[0] = 0
  return blobs.save(bytes.buffer)
}
const VERSION_BYTES = (): blobref => {
  const buffer = new ArrayBuffer(4)
  const view = new DataView(buffer)
  view.setUint32(0, CPES_VERSION_U32, false)
  return blobs.save(buffer)
}

function bigintFromI32(value: i32): bigintref {
  return bigints.fromInt64(value as i64)
}

function samePack(left: tupleref, right: tupleref): bool {
  return blobs.equals(blobs.encode(left), blobs.encode(right))
}

function canonicalHash(typeName: string, payload: blobref): blobref {
  const domainBytes = texts.toUtf8(texts.fromString(DOMAIN))
  const typeBytes = texts.toUtf8(texts.fromString(typeName))
  const part0 = blobs.concat(domainBytes, ZERO_SEPARATOR())
  const part1 = blobs.concat(part0, typeBytes)
  const part2 = blobs.concat(part1, ZERO_SEPARATOR())
  const part3 = blobs.concat(part2, VERSION_BYTES())
  const part4 = blobs.concat(part3, ZERO_SEPARATOR())
  const frame = blobs.concat(part4, payload)
  return sha256.digest(frame)
}

function signerHex(signer: textref): string {
  return texts.toString(blobs.toBase16(texts.toUtf8(signer)))
}

function signerFromHex(hex: string): textref {
  return texts.fromUtf8(blobs.fromBase16(texts.fromString(hex)))
}

function sortStrings(values: string[]): void {
  for (let i = 0; i < values.length; i++) {
    let selected = i

    for (let j = i + 1; j < values.length; j++) {
      if (values[j] < values[selected]) {
        selected = j
      }
    }

    if (selected !== i) {
      const tmp = values[i]
      values[i] = values[selected]
      values[selected] = tmp
    }
  }
}

function uniqueSortedStrings(values: string[]): string[] {
  if (values.length < 1) return values

  const unique: string[] = []
  let previous = ""

  for (let i = 0; i < values.length; i++) {
    const value = values[i]

    if (i === 0 || value !== previous) {
      unique.push(value)
      previous = value
    }
  }

  return unique
}

function normalizeSignerHexes(signers: tupleref): string[] {
  if (!signers) return env.panic<string[]>(texts.fromString("Invalid policy"))

  const length = tuples.length(signers)
  if (length < 1) return env.panic<string[]>(texts.fromString("Invalid policy"))

  const values = new Array<string>(length)

  for (let i = 0; i < length; i++) {
    values[i] = signerHex(wraps.unwrap<textref>(tuples.get(signers, i)))
  }

  sortStrings(values)

  return uniqueSortedStrings(values)
}

function packChunkFromSignerHexes(
  signerHexes: string[],
  start: i32,
  count: i32,
): tupleref {
  switch (count) {
    case 1:
      return tuples.create1(signerFromHex(signerHexes[start]))
    case 2:
      return tuples.create2(
        signerFromHex(signerHexes[start]),
        signerFromHex(signerHexes[start + 1]),
      )
    case 3:
      return tuples.create3(
        signerFromHex(signerHexes[start]),
        signerFromHex(signerHexes[start + 1]),
        signerFromHex(signerHexes[start + 2]),
      )
    case 4:
      return tuples.create4(
        signerFromHex(signerHexes[start]),
        signerFromHex(signerHexes[start + 1]),
        signerFromHex(signerHexes[start + 2]),
        signerFromHex(signerHexes[start + 3]),
      )
    case 5:
      return tuples.create5(
        signerFromHex(signerHexes[start]),
        signerFromHex(signerHexes[start + 1]),
        signerFromHex(signerHexes[start + 2]),
        signerFromHex(signerHexes[start + 3]),
        signerFromHex(signerHexes[start + 4]),
      )
    case 6:
      return tuples.create6(
        signerFromHex(signerHexes[start]),
        signerFromHex(signerHexes[start + 1]),
        signerFromHex(signerHexes[start + 2]),
        signerFromHex(signerHexes[start + 3]),
        signerFromHex(signerHexes[start + 4]),
        signerFromHex(signerHexes[start + 5]),
      )
    case 7:
      return tuples.create7(
        signerFromHex(signerHexes[start]),
        signerFromHex(signerHexes[start + 1]),
        signerFromHex(signerHexes[start + 2]),
        signerFromHex(signerHexes[start + 3]),
        signerFromHex(signerHexes[start + 4]),
        signerFromHex(signerHexes[start + 5]),
        signerFromHex(signerHexes[start + 6]),
      )
    case 8:
      return tuples.create8(
        signerFromHex(signerHexes[start]),
        signerFromHex(signerHexes[start + 1]),
        signerFromHex(signerHexes[start + 2]),
        signerFromHex(signerHexes[start + 3]),
        signerFromHex(signerHexes[start + 4]),
        signerFromHex(signerHexes[start + 5]),
        signerFromHex(signerHexes[start + 6]),
        signerFromHex(signerHexes[start + 7]),
      )
    case 9:
      return tuples.create9(
        signerFromHex(signerHexes[start]),
        signerFromHex(signerHexes[start + 1]),
        signerFromHex(signerHexes[start + 2]),
        signerFromHex(signerHexes[start + 3]),
        signerFromHex(signerHexes[start + 4]),
        signerFromHex(signerHexes[start + 5]),
        signerFromHex(signerHexes[start + 6]),
        signerFromHex(signerHexes[start + 7]),
        signerFromHex(signerHexes[start + 8]),
      )
    default:
      return env.panic<tupleref>(texts.fromString("Invalid signers"))
  }
}

function packFromSignerHexes(signerHexes: string[]): tupleref {
  if (signerHexes.length < 1)
    return env.panic<tupleref>(texts.fromString("Invalid signers"))

  let result: tupleref = null
  let offset = 0

  while (offset < signerHexes.length) {
    const remaining = signerHexes.length - offset
    const count = remaining > 9 ? 9 : remaining
    const chunk = packChunkFromSignerHexes(signerHexes, offset, count)

    result = result ? tuples.concat(result, chunk) : chunk
    offset += count
  }

  return result
}

function isSigner(signers: tupleref, address: textref): bool {
  const length = tuples.length(signers)

  for (let i = 0; i < length; i++) {
    const signer = wraps.unwrap<textref>(tuples.get(signers, i))
    if (texts.equals(signer, address)) return true
  }

  return false
}

function assertSigner(signers: tupleref, address: textref): void {
  if (!isSigner(signers, address)) {
    env.panic<void>(texts.fromString("Unauthorized"))
    return
  }
}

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

namespace key$ {
  const POLICY_KEY = (): textref => texts.fromString(`${DOMAIN}/state/policy`)
  const NONCE_KEY = (): textref => texts.fromString(`${DOMAIN}/state/nonce`)

  const PROPOSAL_PREFIX = (): textref =>
    texts.fromString(`${DOMAIN}/state/proposal/`)
  const APPROVAL_PREFIX = (): textref =>
    texts.fromString(`${DOMAIN}/state/approval/`)
  const EXECUTION_RESULT_PREFIX = (): textref =>
    texts.fromString(`${DOMAIN}/state/execution_result/`)

  const ACTIVE_PROPOSAL_KEY = (): textref =>
    texts.fromString(`${DOMAIN}/state/execution_context/active_proposal`)

  function fromBlob(prefix: textref, id: blobref): textref {
    return texts.concat(prefix, blobs.toBase16(id))
  }

  export function policy(): textref {
    return POLICY_KEY()
  }

  export function nonce(): textref {
    return NONCE_KEY()
  }

  export function proposal(proposalId: blobref): textref {
    return fromBlob(PROPOSAL_PREFIX(), proposalId)
  }

  export function approval(approvalId: blobref): textref {
    return fromBlob(APPROVAL_PREFIX(), approvalId)
  }

  export function executionResult(executionResultId: blobref): textref {
    return fromBlob(EXECUTION_RESULT_PREFIX(), executionResultId)
  }

  export function activeProposal(): textref {
    return ACTIVE_PROPOSAL_KEY()
  }
}

namespace id$ {
  export function nextProposalNonce(): bigintref {
    const found = storage.get(key$.nonce())
    const current = found ? wraps.unwrap<bigintref>(found) : bigints.zero()

    storage.set(key$.nonce(), bigints.inc(current))

    return current
  }

  export function proposal(
    proposer: textref,
    call: tupleref,
    nonce: bigintref,
  ): blobref {
    const callHash = sha256.digest(blobs.encode(call))
    const payload = blobs.encode(
      tuples.create4(modules.self(), nonce, proposer, callHash),
    )
    return canonicalHash("proposal_id", payload)
  }

  export function approval(proposalId: blobref, signer: textref): blobref {
    const payload = blobs.encode(
      tuples.create3(modules.self(), proposalId, signer),
    )
    return canonicalHash("approval_id", payload)
  }

  export function executionResult(proposalId: blobref): blobref {
    const payload = blobs.encode(tuples.create2(modules.self(), proposalId))
    return canonicalHash("execution_result_id", payload)
  }
}

namespace policy$ {
  const TAG = (): textref => DOMAIN_TAG("policy")

  export function assertUninitialized(): void {
    if (storage.get(key$.policy())) {
      env.panic<void>(texts.fromString("Already initialized"))
      return
    }
  }

  export function getTuple(): tupleref {
    const found = storage.get(key$.policy())

    if (!found) return env.panic<tupleref>(texts.fromString("Not initialized"))

    const tuple = wraps.unwrap<tupleref>(found)

    if (!tuple) return env.panic<tupleref>(texts.fromString("Not initialized"))

    return tuple
  }

  export function threshold(tuple: tupleref): bigintref {
    return wraps.unwrap<bigintref>(tuples.get(tuple, 2))
  }

  export function signers(tuple: tupleref): tupleref {
    return wraps.unwrap<tupleref>(tuples.get(tuple, 3))
  }

  export function canonicalize(input: tupleref): tupleref {
    if (!input) return env.panic<tupleref>(texts.fromString("Invalid policy"))
    if (tuples.length(input) < 4)
      return env.panic<tupleref>(texts.fromString("Invalid policy"))

    const foundTag = wraps.unwrap<textref>(tuples.get(input, 0))
    const foundVersion = wraps.unwrap<bigintref>(tuples.get(input, 1))

    if (!texts.equals(foundTag, TAG()))
      return env.panic<tupleref>(texts.fromString("Invalid policy"))
    if (!bigints.eq(foundVersion, VERSION()))
      return env.panic<tupleref>(texts.fromString("Invalid policy"))

    const foundThreshold = wraps.unwrap<bigintref>(tuples.get(input, 2))
    const foundSigners = wraps.unwrap<tupleref>(tuples.get(input, 3))

    const signerHexes = normalizeSignerHexes(foundSigners)

    if (signerHexes.length < 1)
      return env.panic<tupleref>(texts.fromString("Invalid policy"))
    if (bigints.lt(foundThreshold, bigints.one()))
      return env.panic<tupleref>(texts.fromString("Invalid policy"))

    const signerCount = bigintFromI32(signerHexes.length)

    if (bigints.gt(foundThreshold, signerCount))
      return env.panic<tupleref>(texts.fromString("Invalid policy"))

    const normalizedSigners = packFromSignerHexes(signerHexes)

    return tuples.create4(TAG(), VERSION(), foundThreshold, normalizedSigners)
  }

  export function set(canonical: tupleref): void {
    storage.set(key$.policy(), canonical)
  }

  export function init(input: tupleref): void {
    assertUninitialized()
    set(canonicalize(input))
  }

  export function update(input: tupleref): void {
    execution_context$.assertCanUpdatePolicy(input)
    set(canonicalize(input))
  }
}

namespace call$ {
  const TAG = (): textref => DOMAIN_TAG("call")

  export function assertCanonical(call: tupleref): void {
    if (!call) {
      env.panic<void>(texts.fromString("Invalid call"))
      return
    }
    if (tuples.length(call) < 5) {
      env.panic<void>(texts.fromString("Invalid call"))
      return
    }

    const foundTag = wraps.unwrap<textref>(tuples.get(call, 0))
    const foundVersion = wraps.unwrap<bigintref>(tuples.get(call, 1))

    if (!texts.equals(foundTag, TAG())) {
      env.panic<void>(texts.fromString("Invalid call"))
      return
    }
    if (!bigints.eq(foundVersion, VERSION())) {
      env.panic<void>(texts.fromString("Invalid call"))
      return
    }

    const params = wraps.unwrap<tupleref>(tuples.get(call, 4))

    if (!params) {
      env.panic<void>(texts.fromString("Invalid call"))
      return
    }
  }

  export function module(call: tupleref): textref {
    return wraps.unwrap<textref>(tuples.get(call, 2))
  }

  export function method(call: tupleref): textref {
    return wraps.unwrap<textref>(tuples.get(call, 3))
  }

  export function params(call: tupleref): tupleref {
    return wraps.unwrap<tupleref>(tuples.get(call, 4))
  }
}

namespace proposal$ {
  const TAG = (): textref => DOMAIN_TAG("proposal")

  export function create(
    proposalId: blobref,
    call: tupleref,
    proposer: textref,
    approvalsCount: bigintref,
    status: bigintref,
    threshold: bigintref,
    signers: tupleref,
  ): tupleref {
    return tuples.create9(
      TAG(),
      VERSION(),
      proposalId,
      call,
      proposer,
      approvalsCount,
      status,
      threshold,
      signers,
    )
  }

  export function assertCanonical(tuple: tupleref): void {
    if (!tuple) {
      env.panic<void>(texts.fromString("Invalid proposal"))
      return
    }
    if (tuples.length(tuple) < 9) {
      env.panic<void>(texts.fromString("Invalid proposal"))
      return
    }

    const foundTag = wraps.unwrap<textref>(tuples.get(tuple, 0))
    const foundVersion = wraps.unwrap<bigintref>(tuples.get(tuple, 1))

    if (!texts.equals(foundTag, TAG())) {
      env.panic<void>(texts.fromString("Invalid proposal"))
      return
    }
    if (!bigints.eq(foundVersion, VERSION())) {
      env.panic<void>(texts.fromString("Invalid proposal"))
      return
    }
  }

  export function has(proposalId: blobref): bool {
    return !!storage.get(key$.proposal(proposalId))
  }

  export function get(proposalId: blobref): tupleref {
    const found = storage.get(key$.proposal(proposalId))

    if (!found)
      return env.panic<tupleref>(texts.fromString("Proposal not found"))

    const tuple = wraps.unwrap<tupleref>(found)

    assertCanonical(tuple)

    return tuple
  }

  export function set(proposalId: blobref, tuple: tupleref): void {
    assertCanonical(tuple)
    storage.set(key$.proposal(proposalId), tuple)
  }

  export function proposalId(tuple: tupleref): blobref {
    return wraps.unwrap<blobref>(tuples.get(tuple, 2))
  }

  export function call(tuple: tupleref): tupleref {
    return wraps.unwrap<tupleref>(tuples.get(tuple, 3))
  }

  export function proposer(tuple: tupleref): textref {
    return wraps.unwrap<textref>(tuples.get(tuple, 4))
  }

  export function approvalsCount(tuple: tupleref): bigintref {
    return wraps.unwrap<bigintref>(tuples.get(tuple, 5))
  }

  export function status(tuple: tupleref): bigintref {
    return wraps.unwrap<bigintref>(tuples.get(tuple, 6))
  }

  export function threshold(tuple: tupleref): bigintref {
    return wraps.unwrap<bigintref>(tuples.get(tuple, 7))
  }

  export function signers(tuple: tupleref): tupleref {
    return wraps.unwrap<tupleref>(tuples.get(tuple, 8))
  }

  function rewrite(
    proposalId: blobref,
    tuple: tupleref,
    nextApprovalsCount: bigintref,
    nextStatus: bigintref,
  ): void {
    set(
      proposalId,
      create(
        proposalId,
        call(tuple),
        proposer(tuple),
        nextApprovalsCount,
        nextStatus,
        threshold(tuple),
        signers(tuple),
      ),
    )
  }

  export function propose(signer: textref, callInput: tupleref): blobref {
    const currentPolicy = policy$.getTuple()

    assertSigner(policy$.signers(currentPolicy), signer)
    call$.assertCanonical(callInput)

    const nonce = id$.nextProposalNonce()
    const proposalId = id$.proposal(signer, callInput, nonce)

    if (has(proposalId))
      return env.panic<blobref>(texts.fromString("Proposal already exists"))

    set(
      proposalId,
      create(
        proposalId,
        callInput,
        signer,
        bigints.one(),
        STATUS_OPEN(),
        policy$.threshold(currentPolicy),
        policy$.signers(currentPolicy),
      ),
    )
    approval$.set(proposalId, signer, true)

    return proposalId
  }

  export function approve(proposalId: blobref, signer: textref): bigintref {
    const tuple = get(proposalId)

    if (!bigints.eq(status(tuple), STATUS_OPEN()))
      return env.panic<bigintref>(texts.fromString("Proposal is not open"))

    assertSigner(signers(tuple), signer)

    if (approval$.has(proposalId, signer)) return approvalsCount(tuple)

    approval$.set(proposalId, signer, true)

    const updatedApprovalCount = bigints.inc(approvalsCount(tuple))

    rewrite(proposalId, tuple, updatedApprovalCount, status(tuple))

    return updatedApprovalCount
  }

  export function execute(proposalId: blobref): tupleref {
    const tuple = get(proposalId)
    const currentStatus = status(tuple)

    if (bigints.eq(currentStatus, STATUS_EXECUTED()))
      return execution_result$.get(proposalId)
    if (bigints.eq(currentStatus, STATUS_CLOSED()))
      return env.panic<tupleref>(texts.fromString("Proposal is closed"))

    if (bigints.lt(approvalsCount(tuple), threshold(tuple)))
      return env.panic<tupleref>(texts.fromString("Insufficient approvals"))

    const callInput = call(tuple)

    call$.assertCanonical(callInput)

    execution_context$.setActive(proposalId)

    const wrapped = modules.call(
      call$.module(callInput),
      call$.method(callInput),
      call$.params(callInput),
    )
    const result = tuples.create1(wraps.unwrap<externref>(wrapped))

    execution_context$.clearActive()

    rewrite(proposalId, tuple, approvalsCount(tuple), STATUS_EXECUTED())
    execution_result$.set(proposalId, result)

    return result
  }

  export function close(proposalId: blobref, signer: textref): void {
    const tuple = get(proposalId)

    assertSigner(signers(tuple), signer)

    if (!bigints.eq(status(tuple), STATUS_OPEN())) {
      env.panic<void>(texts.fromString("Proposal is not open"))
      return
    }

    rewrite(proposalId, tuple, approvalsCount(tuple), STATUS_CLOSED())
  }

  export function view(proposalKey: blobref): tupleref {
    const tuple = get(proposalKey)

    return tuples.create8(
      DOMAIN_TAG("proposal_view"),
      VERSION(),
      proposalId(tuple),
      call(tuple),
      proposer(tuple),
      approvalsCount(tuple),
      approval$.listFromProposal(tuple),
      status(tuple),
    )
  }
}

namespace approval$ {
  function key(proposalId: blobref, signer: textref): textref {
    return key$.approval(id$.approval(proposalId, signer))
  }

  export function has(proposalId: blobref, signer: textref): bool {
    const found = storage.get(key(proposalId, signer))
    if (!found) return false

    const value = wraps.unwrap<bigintref>(found)

    return bigints.eq(value, bigints.one())
  }

  export function set(
    proposalId: blobref,
    signer: textref,
    approved: bool,
  ): void {
    storage.set(
      key(proposalId, signer),
      approved ? bigints.one() : bigints.zero(),
    )
  }

  export function listFromProposal(proposal: tupleref): tupleref {
    const signers = proposal$.signers(proposal)
    const signersLength = tuples.length(signers)

    const approvedSignerHexes: string[] = []

    for (let i = 0; i < signersLength; i++) {
      const signer = wraps.unwrap<textref>(tuples.get(signers, i))

      if (has(proposal$.proposalId(proposal), signer)) {
        approvedSignerHexes.push(signerHex(signer))
      }
    }

    if (approvedSignerHexes.length < 1)
      return env.panic<tupleref>(texts.fromString("Invalid proposal approvals"))

    return packFromSignerHexes(approvedSignerHexes)
  }
}

namespace execution_context$ {
  const EMPTY_BLOB = (): blobref => blobs.save(new ArrayBuffer(0))

  export function setActive(proposalId: blobref): void {
    storage.set(key$.activeProposal(), proposalId)
  }

  export function clearActive(): void {
    storage.set(key$.activeProposal(), EMPTY_BLOB())
  }

  function getActive(): blobref {
    const found = storage.get(key$.activeProposal())

    if (!found) return null

    const current = wraps.unwrap<blobref>(found)

    if (blobs.length(current) === 0) return null

    return current
  }

  export function assertCanUpdatePolicy(policyInput: tupleref): void {
    const activeProposalId = getActive()

    if (!activeProposalId) {
      env.panic<void>(texts.fromString("Unauthorized"))
      return
    }

    const proposal = proposal$.get(activeProposalId)
    const call = proposal$.call(proposal)

    call$.assertCanonical(call)

    if (!texts.equals(call$.module(call), modules.self())) {
      env.panic<void>(texts.fromString("Unauthorized"))
      return
    }

    if (!texts.equals(call$.method(call), UPDATE_POLICY_METHOD())) {
      env.panic<void>(texts.fromString("Unauthorized"))
      return
    }

    const params = call$.params(call)

    if (tuples.length(params) !== 1) {
      env.panic<void>(texts.fromString("Unauthorized"))
      return
    }

    const expectedPolicy = wraps.unwrap<tupleref>(tuples.get(params, 0))

    if (!samePack(expectedPolicy, policyInput)) {
      env.panic<void>(texts.fromString("Unauthorized"))
      return
    }
  }
}

namespace execution_result$ {
  const TAG = (): textref => DOMAIN_TAG("execution_result")

  export function set(proposalId: blobref, result: tupleref): void {
    storage.set(
      key$.executionResult(id$.executionResult(proposalId)),
      tuples.create3(TAG(), VERSION(), result),
    )
  }

  export function get(proposalId: blobref): tupleref {
    const found = storage.get(
      key$.executionResult(id$.executionResult(proposalId)),
    )

    if (!found)
      return env.panic<tupleref>(texts.fromString("Missing execution result"))

    const tuple = wraps.unwrap<tupleref>(found)

    if (!tuple)
      return env.panic<tupleref>(texts.fromString("Missing execution result"))
    if (tuples.length(tuple) < 3)
      return env.panic<tupleref>(texts.fromString("Missing execution result"))

    const foundTag = wraps.unwrap<textref>(tuples.get(tuple, 0))
    const foundVersion = wraps.unwrap<bigintref>(tuples.get(tuple, 1))

    if (!texts.equals(foundTag, TAG()))
      return env.panic<tupleref>(texts.fromString("Missing execution result"))
    if (!bigints.eq(foundVersion, VERSION()))
      return env.panic<tupleref>(texts.fromString("Missing execution result"))

    return wraps.unwrap<tupleref>(tuples.get(tuple, 2))
  }
}

/**
 * Initialize the multisig policy.
 *
 * @param policyInput Canonical policy tuple:
 * - [0] "bobine.multisig/policy"
 * - [1] 1
 * - [2] threshold
 * - [3] signers (pack list of textref)
 */
export function init(policyInput: tupleref): void {
  policy$.init(policyInput)
}

/**
 * Read the stored canonical policy tuple.
 *
 * @returns Canonical policy tuple.
 */
export function policy(): tupleref {
  return policy$.getTuple()
}

/**
 * Propose a canonical call intent.
 *
 * Call tuple format:
 *
 * - [0] "bobine.multisig/call"
 * - [1] 1
 * - [2] target module address (textref)
 * - [3] method name (textref)
 * - [4] params (tupleref)
 *
 * The proposer is auto-approved.
 *
 * @param session Caller session.
 * @param call Canonical call tuple.
 * @returns Deterministic proposal id (blobref).
 */
export function propose(session: tupleref, call: tupleref): blobref {
  const caller = session$.assert(session)
  return proposal$.propose(caller, call)
}

/**
 * Approve an open proposal.
 *
 * Approval is idempotent for a given signer.
 *
 * @param session Caller session.
 * @param proposalId Proposal id.
 * @returns Updated approval count.
 */
export function approve(session: tupleref, proposalId: blobref): bigintref {
  const caller = session$.assert(session)
  return proposal$.approve(proposalId, caller)
}

/**
 * Execute an open proposal once threshold is met.
 *
 * Execution is idempotent: once executed, repeated calls return
 * the stored execution result without re-running the call.
 *
 * @param proposalId Proposal id.
 * @returns Result of the executed call.
 */
export function execute(proposalId: blobref): tupleref {
  return proposal$.execute(proposalId)
}

/**
 * Close an open proposal without execution.
 *
 * Authorization rule: any signer from the proposal policy snapshot can close.
 *
 * @param session Caller session.
 * @param proposalId Proposal id.
 */
export function close(session: tupleref, proposalId: blobref): void {
  const caller = session$.assert(session)
  proposal$.close(proposalId, caller)
}

/**
 * Read the current proposal view.
 *
 * ProposalView tuple:
 *
 * - [0] "bobine.multisig/proposal_view"
 * - [1] 1
 * - [2] proposal_id
 * - [3] call
 * - [4] proposer
 * - [5] approvals_count
 * - [6] approvals
 * - [7] status (0=open, 1=executed, 2=closed)
 *
 * @param proposalId Proposal id.
 * @returns Canonical proposal view tuple.
 */
export function proposal(proposalId: blobref): tupleref {
  return proposal$.view(proposalId)
}

/**
 * Update the multisig policy.
 *
 * This method is intentionally restricted and can only be called while a
 * proposal is executing, when that proposal explicitly targets:
 * [self, "update_policy", [policyInput]]
 *
 * @param policyInput New policy tuple.
 */
export function update_policy(policyInput: tupleref): void {
  policy$.update(policyInput)
}
