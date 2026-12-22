import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: '/stellarorbit/',
  // Preview host names come from the environment, never from the repo.
  server: { allowedHosts: process.env.VITE_ALLOWED_HOSTS?.split(',') ?? [] },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});
