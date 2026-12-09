import { defineConfig } from 'vitest/config';

// GitHub Pages serves the site under /lotto/
export default defineConfig({
  base: process.env.BASE_PATH ?? '/lotto/',
  build: { target: 'es2020' },
  test: { include: ['tests/**/*.test.ts'] },
});
