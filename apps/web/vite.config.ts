import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function localHttps(required: boolean) {
  const { TRUSTSIGN_TLS_CERT_FILE: cert, TRUSTSIGN_TLS_KEY_FILE: key } = process.env;
  if (!required && !cert && !key) return {};
  if (Boolean(cert) !== Boolean(key)) throw new Error('Set both TrustSign TLS file paths');

  const folder = join(homedir(), '.trustsign');
  const certPath = cert || join(folder, 'localhost.pem');
  const keyPath = key || join(folder, 'localhost-key.pem');
  if (!existsSync(certPath) || !existsSync(keyPath)) {
    throw new Error('Thiếu chứng chỉ hoặc khóa localhost. Xem docs/run.md mục HTTPS đăng ký.');
  }
  return {
    https: { cert: readFileSync(certPath), key: readFileSync(keyPath) },
    proxy: { '/api/v1/': { target: 'http://127.0.0.1:53000', changeOrigin: false } },
  };
}

export default defineConfig(({ command, mode }) => ({
  plugins: [react(), tailwindcss()],
  server: {
    host: 'localhost', port: 53001, strictPort: true,
    ...(command === 'serve' ? localHttps(mode === 'https') : {}),
  },
}));
