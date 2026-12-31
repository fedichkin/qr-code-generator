import { fileURLToPath, URL } from 'node:url';
import { gzipSync } from 'node:zlib';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

// Feature live-qr-preview, ADR-0008: content never leaves the browser. GitHub Pages cannot set
// headers, so the policy ships as a meta tag — production only (the dev server needs HMR).
const CONTENT_SECURITY_POLICY =
  "default-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; img-src 'self' data: blob:";

// spec §6: initial JS ≤ 120 kB gzip (kB = 1000 bytes, as Vite reports sizes).
const INITIAL_JS_BUDGET_BYTES = 120_000;

function contentSecurityPolicy(): Plugin {
  return {
    name: 'qr:content-security-policy',
    apply: 'build',
    transformIndexHtml() {
      return [
        {
          tag: 'meta',
          attrs: { 'http-equiv': 'Content-Security-Policy', content: CONTENT_SECURITY_POLICY },
          injectTo: 'head-prepend',
        },
      ];
    },
  };
}

/** The two files every visitor needs (c3-redesign ADR-0003); the other sets wait for unicode-range. */
const PRELOADED_FONTS = ['Onest-latin.woff2', 'Unbounded-latin.woff2'];

function fontPreload(fileNames: readonly string[]): Plugin {
  let base = '/';
  return {
    name: 'qr:font-preload',
    apply: 'build',
    configResolved(config) {
      base = config.base;
    },
    transformIndexHtml: {
      order: 'post',
      handler(_html, { bundle }) {
        return fileNames.map((name) => {
          const asset = Object.values(bundle ?? {}).find(
            (output) => output.type === 'asset' && output.names.includes(name),
          );
          if (!asset) {
            throw new Error(
              `[qr:font-preload] ${name} is not among the built files: check fonts.css and PRELOADED_FONTS in vite.config.ts`,
            );
          }
          return {
            tag: 'link',
            attrs: {
              rel: 'preload',
              href: `${base}${asset.fileName}`,
              as: 'font',
              type: 'font/woff2',
              crossorigin: '',
            },
            injectTo: 'head' as const,
          };
        });
      },
    },
  };
}

function initialJsBudget(budgetBytes: number): Plugin {
  return {
    name: 'qr:initial-js-budget',
    enforce: 'post',
    apply: 'build',
    generateBundle(_options, bundle) {
      const initial = new Set<string>();
      const visit = (fileName: string) => {
        const chunk = bundle[fileName];
        if (!chunk || chunk.type !== 'chunk' || initial.has(fileName)) return;
        initial.add(fileName);
        chunk.imports.forEach(visit);
      };
      for (const [fileName, output] of Object.entries(bundle)) {
        if (output.type === 'chunk' && output.isEntry) visit(fileName);
      }

      let gzipBytes = 0;
      for (const fileName of initial) {
        const chunk = bundle[fileName];
        if (chunk?.type === 'chunk') gzipBytes += gzipSync(chunk.code).length;
      }

      const summary = `initial JS ${(gzipBytes / 1000).toFixed(2)} kB gzip (budget ${budgetBytes / 1000} kB)`;
      if (gzipBytes > budgetBytes) {
        this.error(`JS budget exceeded: ${summary}`);
      }
      console.info(`\n[qr:initial-js-budget] ${summary}`);
    },
  };
}

// GitHub Pages serves the site from /qr-code-generator/ (ADR-0004).
export default defineConfig({
  base: '/qr-code-generator/',
  plugins: [
    react(),
    contentSecurityPolicy(),
    fontPreload(PRELOADED_FONTS),
    initialJsBudget(INITIAL_JS_BUDGET_BYTES),
  ],
  build: {
    // The polyfill re-fetches modulepreload links with fetch(), which connect-src 'none' blocks
    // (ADR-0008); every browser we target supports modulepreload natively.
    modulePreload: { polyfill: false },
    // Vite turns files under 4 kB into data: URLs, which default-src 'self' blocks for fonts.
    assetsInlineLimit: (filePath) => (filePath.endsWith('.woff2') ? false : undefined),
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
