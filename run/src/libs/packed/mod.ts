export { Packed } from "@hazae41/webpack"

export type Packable =
  | null
  | number
  | Uint8Array
  | string
  | bigint
  | Array<Packable>
  | { [key: string]: Packable }
