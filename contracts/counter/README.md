# Counter ![pedagogical](https://img.shields.io/badge/pedagogical-2EC4B6)

Per-account counter with Ed25519 session authentication.

<!-- DEPLOYMENTS:START -->

## Deployments

- **garage-ccamel-bob0**: `27a3932dd112d4a2c96ba657176d9a2c4f930c200c35b2389e72b84bded20db4`
- **garage-hazae41-bob0**: `27a3932dd112d4a2c96ba657176d9a2c4f930c200c35b2389e72b84bded20db4`

<!-- DEPLOYMENTS:END -->

## Overview

Maintains isolated counters keyed by account address. Requires an Ed25519 session module for authentication and nonce management.

## Usage Scenarios

<!-- FEATURES:START -->

As a user of the Bobine platform
I want to maintain a per-account counter
So that I can increment, read, and reset my own counter value
And I can only do so through an authenticated call (capability) for my abstract account

### Shared Setup

This setup is applied before each published scenario.

Here are the steps:

- **Given** I deploy contract `"counter"`; and I deploy contract `"ed25519"`; and I use auth module `"ed25519"`

### 1. Counter lifecycle for one user

This scenario demonstrates a practical interaction sequence for this contract.

Here are the steps of the scenario:

- **Given** I have keys for `"Alice"`

- **When** I invoke `"counter"` method `"value"` through auth

- **Then** the execution should succeed; and the returned value should be `"bigint:0"`

- **When** I invoke `"counter"` method `"add"` through auth

- **Then** the execution should succeed; and the returned value should be `"bigint:1"`

- **When** I invoke `"counter"` method `"add"` through auth

- **Then** the execution should succeed; and the returned value should be `"bigint:2"`

- **When** I invoke `"counter"` method `"value"` through auth

- **Then** the execution should succeed; and the returned value should be `"bigint:2"`

- **When** I invoke `"counter"` method `"reset"` through auth

- **Then** the execution should succeed; and the returned value should be `"bigint:0"`

### 2. Counter isolation between two users

This scenario demonstrates a practical interaction sequence for this contract.

Here are the steps of the scenario:

- **Given** I have keys for `"Alice"`

- **When** I invoke `"counter"` method `"add"` through auth

- **Then** the execution should succeed; and the returned value should be `"bigint:1"`

- **Given** I have keys for `"Bob"`

- **When** I invoke `"counter"` method `"value"` through auth

- **Then** the execution should succeed; and the returned value should be `"bigint:0"`

- **When** I invoke `"counter"` method `"add"` through auth

- **Then** the execution should succeed; and the returned value should be `"bigint:1"`

- **Given** I have keys for `"Alice"`

- **When** I invoke `"counter"` method `"value"` through auth

- **Then** the execution should succeed; and the returned value should be `"bigint:1"`

### 3. Reset only affects the current user

This scenario demonstrates a practical interaction sequence for this contract.

Here are the steps of the scenario:

- **Given** I have keys for `"Alice"`

- **When** I invoke `"counter"` method `"add"` through auth

- **Then** the execution should succeed; and the returned value should be `"bigint:1"`

- **When** I invoke `"counter"` method `"add"` through auth

- **Then** the execution should succeed; and the returned value should be `"bigint:2"`

- **Given** I have keys for `"Bob"`

- **When** I invoke `"counter"` method `"add"` through auth

- **Then** the execution should succeed; and the returned value should be `"bigint:1"`

- **When** I invoke `"counter"` method `"reset"` through auth

- **Then** the execution should succeed; and the returned value should be `"bigint:0"`

- **Given** I have keys for `"Alice"`

- **When** I invoke `"counter"` method `"value"` through auth

- **Then** the execution should succeed; and the returned value should be `"bigint:2"`

<!-- FEATURES:END -->

## Methods

<!-- METHODS:START -->

### 🔹 `add(session)`

Atomically increments the counter for the caller.

**Parameters:**

- `session` - Session tupleref [ed25519_module_address, pubkey]

**Returns:**

Incremented counter value

### 🔹 `reset(session)`

Reset the caller counter to zero.

**Parameters:**

- `session` - Session tupleref [ed25519_module_address, pubkey]

**Returns:**

Reset counter value

### 🔹 `value(session)`

Read the caller counter value.

**Parameters:**

- `session` - Session tupleref [ed25519_module_address, pubkey]

**Returns:**

Counter value

<!-- METHODS:END -->

## Examples

### Setup

Follow [Signed calls](../../README.md#signed-calls) to deploy OpenBob Ed25519
and configure `SIGKEY`, `PUBKEY`, and `CHAIN`.

### Usage

```bash
# First call
npm run execute:sign <ed25519_module_address> <counter_module_address> add
# → 1

# Second call
npm run execute:sign <ed25519_module_address> <counter_module_address> add
# → 2

# Get current value
npm run execute:sign <ed25519_module_address> <counter_module_address> value
# → 2
```

## Use cases

- Session-based authentication with Ed25519
- Per-account state management
- Composable authentication modules
