import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: '/stellarorbit/',
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});
