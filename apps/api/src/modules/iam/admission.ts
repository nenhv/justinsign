import { createHmac } from 'node:crypto';

export class AdmissionDenied extends Error {}

export function admission(key: Buffer, clock: () => number) {
  const window = 900_000;
  const slots = new Map<string, number[]>();
  return (email: string, ip: string, mode: 'register' | 'resend' | 'complete' | 'login' | 'enrollment') => {
    const now = clock();
    for (const [id, stamps] of slots) if (now - stamps.at(-1)! >= window) slots.delete(id);
    const hashed = createHmac('sha256', key).update('admission\0').update(email).digest('hex');
    const kind = mode === 'register' || mode === 'resend' ? 'start' : mode;
    const ids = [kind + ':email:' + hashed, kind + ':ip:' + ip];
    const limits = [{ start: 5, complete: 15, login: 10, enrollment: 30 }[kind], 30];
    const counts = ids.map(id => (slots.get(id) ?? []).filter(stamp => now - stamp < window));
    if (counts.some((stamps, index) => stamps.length >= limits[index]) ||
        (mode === 'resend' && counts[0].some(stamp => now - stamp < 60_000))) {
      throw new AdmissionDenied();
    }
    if (slots.size + ids.filter(id => !slots.has(id)).length > 4096) throw new Error('Admission capacity reached');
    ids.forEach((id, index) => slots.set(id, [...counts[index], now]));
  };
}
