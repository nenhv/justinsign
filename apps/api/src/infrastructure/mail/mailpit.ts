import { createRequire } from 'node:module';

interface LocalSmtp {
  sendMail(message: { from: string; to: string; subject: string; text: string }): Promise<{ accepted: unknown[] }>;
}

export function mailpitSender(port: number): (email: string, code: string) =>
  Promise<'ACCEPTED' | 'NO_SEND' | 'UNKNOWN'> {
  const nodemailer = createRequire(import.meta.url)('nodemailer') as {
    createTransport(options: Record<string, unknown>): LocalSmtp;
  };
  const transport = nodemailer.createTransport({
    host: '127.0.0.1', port, secure: false, ignoreTLS: true,
    connectionTimeout: 5000, greetingTimeout: 5000, socketTimeout: 8000,
    logger: false, debug: false, disableFileAccess: true, disableUrlAccess: true,
  });
  return async (email, code) => {
    try {
      const result = await transport.sendMail({
        from: 'verification@example.test', to: email, subject: 'TrustSign email verification',
        text: `Your TrustSign verification code is ${code}. It expires in 10 minutes.`,
      });
      return result.accepted.length === 1 ? 'ACCEPTED' : 'UNKNOWN';
    } catch (error) {
      const failure = error as { code?: string; command?: string };
      return failure.code === 'ECONNECTION' && failure.command === 'CONN' ? 'NO_SEND' : 'UNKNOWN';
    }
  };
}
