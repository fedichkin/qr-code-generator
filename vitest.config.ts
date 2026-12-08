import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.ts';

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/test/setup.ts'],
      include: ['src/**/*.test.{ts,tsx}'],
      // tokens.css is read raw by its contrast test (qr-colors T5); other CSS stays stubbed.
      css: { include: [/tokens\.css/], modules: { classNameStrategy: 'non-scoped' } },
    },
  }),
);
