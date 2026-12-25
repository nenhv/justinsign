import { InvalidAuthInput, readBinding } from '../auth-input.ts';

export function sessionCookie(header: string | undefined) {
  try {
    return readBinding(header, '__Host-ts-session');
  } catch (error) {
    if (!(error instanceof InvalidAuthInput)) throw error;
    return undefined;
  }
}

// UTC with six fractional digits. Date is used for calendar validation only.
const position = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z)~([a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12})$/;

export function parsePage(url: string) {
  const start = url.indexOf('?');
  const params = new URLSearchParams(start === -1 ? '' : url.slice(start + 1));
  for (const key of params.keys()) {
    if ((key !== 'limit' && key !== 'cursor') || params.getAll(key).length !== 1) throw new InvalidAuthInput();
  }
  const limit = params.get('limit') ?? '20';
  if (!/^(?:[1-9]\d?|100)$/.test(limit)) throw new InvalidAuthInput();
  const cursor = params.get('cursor');
  if (cursor === null) return { limit: Number(limit) };
  if (cursor.length > 256 || !/^[\w-]+$/.test(cursor)) throw new InvalidAuthInput();
  const decoded = Buffer.from(cursor, 'base64url');
  const match = position.exec(decoded.toString('utf8'));
  if (!match || decoded.toString('base64url') !== cursor) throw new InvalidAuthInput();
  const [, created, id] = match;
  const time = Date.parse(created);
  if (!Number.isFinite(time) || created.startsWith('0000') ||
      new Date(time).toISOString() !== created.slice(0, 23) + 'Z') throw new InvalidAuthInput();
  return { limit: Number(limit), created, id };
}

export type SessionPage = ReturnType<typeof parsePage>;
