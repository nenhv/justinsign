export interface RegistrationConfig {
  origin: string;
  derivation: Buffer;
  verifier: Buffer;
}

function loopbackPort(value: string | undefined, fallback: number) {
  const port = Number(value ?? fallback);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid loopback port');
  return port;
}

export function registrationConfig(env: NodeJS.ProcessEnv): RegistrationConfig | undefined {
  const { REGISTRATION_ORIGIN: origin, REGISTRATION_OTP_DERIVATION_KEY: derivation,
    REGISTRATION_OTP_VERIFIER_KEY: verifier } = env;
  if (!derivation && !verifier) return;
  if (!origin || !/^https:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/.test(origin) ||
      !derivation || !verifier || !/^[0-9a-f]{64}$/i.test(derivation) ||
      !/^[0-9a-f]{64}$/i.test(verifier) || derivation.toLowerCase() === verifier.toLowerCase()) {
    throw new Error('Invalid registration fixture configuration');
  }
  return { origin, derivation: Buffer.from(derivation, 'hex'), verifier: Buffer.from(verifier, 'hex') };
}

export function serverConfig(env: NodeJS.ProcessEnv) {
  const url = new URL(env.P01A_DATABASE_URL ?? '');
  if (url.protocol !== 'postgresql:' || url.hostname !== '127.0.0.1' ||
      url.pathname !== '/trustsign_p01a' || url.search || url.hash) {
    throw new Error('Invalid loopback fixture configuration');
  }
  const registration = registrationConfig(env);
  return {
    connectionString: url.href,
    port: loopbackPort(env.API_PORT, 53000),
    registration,
    smtpPort: registration ? loopbackPort(env.REGISTRATION_SMTP_PORT, 11025) : undefined,
  };
}
