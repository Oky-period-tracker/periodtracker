import { pbkdf2Async } from '@noble/hashes/pbkdf2'
import { sha256 } from '@noble/hashes/sha2'
import { bytesToHex, hexToBytes } from '@noble/hashes/utils'

import { normalisePassword } from './rules'

/** What is kept of a password, to check it without internet. */
export type HashedPassword = { hash: string; salt: string }

/** As in version 8: more is safer, but too slow on an old phone */
const ITERATIONS = 10000

const toHash = async (password: string, salt: string) =>
  bytesToHex(
    await pbkdf2Async(sha256, normalisePassword(password), hexToBytes(salt), {
      c: ITERATIONS,
      dkLen: 32,
    }),
  )

/** @param salt Random bytes, different for each password. */
export async function hashPassword(password: string, salt: Uint8Array): Promise<HashedPassword> {
  const hexSalt = bytesToHex(salt)
  return { hash: await toHash(password, hexSalt), salt: hexSalt }
}

/** Whether this is the password that was hashed. */
export const isPassword = async (password: string, { hash, salt }: HashedPassword) =>
  (await toHash(password, salt)) === hash
