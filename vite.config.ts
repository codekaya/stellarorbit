import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: '/stellarorbit/',
  server: { allowedHosts: process.env.VITE_ALLOWED_HOSTS?.split(',').map(host => host.trim()).filter(Boolean) ?? [] },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});
