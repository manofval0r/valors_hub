import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const digest = (value: string) => createHash('sha256').update(value).digest();

/** Constant-time compare. An unset secret matches nothing. */
export function secretMatches(given: string | null, expected: string | undefined): boolean {
  return Boolean(given && expected) && timingSafeEqual(digest(given), digest(expected));
}

export function signatureMatches(body: string, signature: string | null, secret: string | undefined): boolean {
  if (!secret) return false;
  return secretMatches(signature, `sha256=${createHmac('sha256', secret).update(body).digest('hex')}`);
}
