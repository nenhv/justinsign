import { InvalidAuthInput, readBinding } from '../auth-input.ts';
import { normalizeEmail } from '../email.ts';

// JSON.parse collapses repeated properties. Count member names in our flat DTO first.
export function checkFields(bytes: Buffer, count: number) {
  const strings = bytes.toString('utf8').matchAll(/"(?:[^"\\]|\\.)*"\s*(:)?/g);
  if (Array.from(strings).filter(match => match[1]).length !== count) throw new InvalidAuthInput();
}

export function parseLogin(body: unknown, cookie?: string) {
  if (!body || typeof body !== 'object' || Array.isArray(body) ||
      Object.keys(body).length !== 2 || !Object.hasOwn(body, 'email') || !Object.hasOwn(body, 'password')) {
    throw new InvalidAuthInput();
  }
  const { email, password } = body as Record<string, unknown>;
  const normalized = normalizeEmail(email);
  if (!normalized || typeof password !== 'string' || !password.isWellFormed() ||
      [...password].length < 15 || [...password].length > 128) throw new InvalidAuthInput();
  return { email: normalized, password, previous: readBinding(cookie, '__Host-ts-preauth') };
}

export type LoginInput = ReturnType<typeof parseLogin>;

function field(body: unknown, name: string) {
  if (!body || typeof body !== 'object' || Array.isArray(body) ||
      Object.keys(body).length !== 1 || !Object.hasOwn(body, name)) throw new InvalidAuthInput();
  const value = (body as Record<string, unknown>)[name];
  if (typeof value !== 'string') throw new InvalidAuthInput();
  return value;
}

export function parseEnrollment(body: unknown) {
  const password = field(body, 'currentPassword');
  if (!password.isWellFormed() || [...password].length < 15 || [...password].length > 128) {
    throw new InvalidAuthInput();
  }
  return password;
}

export function parseConfirmation(body: unknown, factorId: unknown) {
  const code = field(body, 'code');
  if (!/^[0-9]{6}$/.test(code) || typeof factorId !== 'string' ||
      !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(factorId)) throw new InvalidAuthInput();
  return { code, factorId: factorId.toLowerCase() };
}
