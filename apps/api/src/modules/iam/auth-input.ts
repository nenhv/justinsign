export class InvalidAuthInput extends Error {}

export function readBinding(header: string | undefined, name: string) {
  const entries = (header ?? '').split(';').map(part => part.trim())
    .filter(part => part.split('=', 1)[0].trim() === name);
  if (!entries.length) return;
  const value = entries[0].slice(name.length + 1);
  if (entries.length !== 1 || !entries[0].startsWith(name + '=') || !/^[\w-]{43}$/.test(value) ||
      Buffer.from(value, 'base64url').toString('base64url') !== value) throw new InvalidAuthInput();
  return value;
}
