import { existsSync, readFileSync } from 'node:fs';
import { Agent } from 'node:https';
import { rootCertificates } from 'node:tls';
import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const caFile =
  process.env.NODE_EXTRA_CA_CERTS ??
  (process.platform === 'darwin' ? '/etc/ssl/cert.pem' : undefined);
const apiAgent =
  caFile && existsSync(caFile)
    ? new Agent({ ca: [...rootCertificates, readFileSync(caFile, 'utf8')] })
    : undefined;

const apiProxy = {
  agent: apiAgent,
  target: 'https://webdev-hw-api.herokuapp.com',
  changeOrigin: true,
};

export default defineConfig({
  server: { proxy: { '/api/fitness': apiProxy } },
  preview: { proxy: { '/api/fitness': apiProxy } },
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
});
