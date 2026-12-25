import { randomBytes } from 'node:crypto';
import { appendFileSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { serverConfig } from '../src/config/registration.ts';

const file = new URL('../../../.env', import.meta.url);
const original = readFileSync(file, 'utf8');
const env = parseEnv(original);
const defaults = {
  REGISTRATION_ORIGIN: 'https://localhost:53001',
  REGISTRATION_SMTP_PORT: '11025',
  REGISTRATION_OTP_DERIVATION_KEY: randomBytes(32).toString('hex'),
  REGISTRATION_OTP_VERIFIER_KEY: randomBytes(32).toString('hex'),
};

const lines = [];
for (const [name, value] of Object.entries(defaults)) {
  if (env[name]) continue;
  if (Object.hasOwn(env, name)) {
    throw new Error(`${name} is empty. Remove the blank assignment before setup.`);
  }
  lines.push(`${name}=${value}`);
}

const eol = original.includes('\r\n') ? '\r\n' : '\n';
const addition = eol + lines.join(eol) + eol;
const config = serverConfig(parseEnv(original + addition));
if (!config.registration) throw new Error('Registration configuration incomplete');
if (lines.length) appendFileSync(file, addition, { mode: 0o600 });
console.log('Registration configured. Restart the API with npm.cmd run dev:api');
