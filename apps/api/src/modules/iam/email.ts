const dotAtom = /^[A-Za-z0-9!#$%&'*+\/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+\/=?^_`{|}~-]+)*$/;
const dnsLabel = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/;

export function normalizeEmail(value: unknown): string | undefined {
  if (typeof value !== 'string' || /[^\x20-\x7e]/.test(value)) return;
  const address = value.trim();
  if (address.length > 254) return;
  const parts = address.split('@');
  if (parts.length !== 2) return;
  const [local, domain] = parts;
  const labels = domain.split('.');
  if (local.length > 64 || !dotAtom.test(local) || labels.length < 2 ||
      !labels.every(label => dnsLabel.test(label))) return;
  return `${local}@${domain.toLowerCase()}`;
}
