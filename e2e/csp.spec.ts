import { expect, test, type Page } from '@playwright/test';

// ADR-0008, verbatim. Changing it means revisiting the ADR.
const POLICY =
  "default-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; img-src 'self' data: blob:";

function collectCspViolations(page: Page): string[] {
  const violations: string[] = [];
  page.on('console', (message) => {
    if (/Content Security Policy/i.test(message.text())) {
      violations.push(message.text());
    }
  });
  page.on('pageerror', (error) => violations.push(`pageerror: ${error.message}`));
  return violations;
}

test('the production page carries the no-egress CSP meta verbatim', async ({ page }) => {
  await page.goto('./');

  const meta = page.locator('meta[http-equiv="Content-Security-Policy"]');
  await expect(meta).toHaveCount(1);
  await expect(meta).toHaveAttribute('content', POLICY);
});

test('the page loads and renders under the CSP without a single violation', async ({ page }) => {
  const violations = collectCspViolations(page);

  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1, name: 'QR Code Generator' })).toBeVisible();
  // Styles from the CSS bundle applied: the body has the token background, not the UA default white.
  await expect(page.locator('body')).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');

  expect(violations).toEqual([]);
});

test('typing and pasting into the field raises no CSP violation', async ({ page }) => {
  const violations = collectCspViolations(page);
  await page.goto('./');
  const field = page.getByRole('textbox', { name: 'Text or link' });

  await field.pressSequentially('https://example.dev/portfolio');
  await expect(page.getByRole('img', { name: 'QR code for your text' })).toBeVisible();
  await field.fill('a'.repeat(3000));
  await expect(page.getByRole('img', { name: 'Outdated QR code' })).toBeVisible();

  expect(violations).toEqual([]);
});

test('the CSP blocks outgoing requests from page code', async ({ page }) => {
  const violations = collectCspViolations(page);
  await page.goto('./');

  const fetched = await page.evaluate(() =>
    fetch('https://example.com/').then(
      () => 'sent',
      () => 'blocked',
    ),
  );

  expect(fetched).toBe('blocked');
  expect(violations.some((v) => /connect-src/.test(v))).toBe(true);
});

test('the build ships no modulepreload polyfill, whose fetch() would break connect-src', async ({
  page,
}) => {
  // Vite's polyfill re-fetches modulepreload links with fetch() in browsers without native
  // support; under connect-src 'none' that is a CSP violation once a second chunk exists (F9).
  await page.goto('./');
  const sources = await page
    .locator('script[src]')
    .evaluateAll((scripts) => scripts.map((s) => (s as HTMLScriptElement).src));
  expect(sources.length).toBeGreaterThan(0);

  for (const src of sources) {
    const code = await (await page.request.get(src)).text();
    expect(code.length).toBeGreaterThan(1000);
    const polyfill = /relList[\s\S]{0,60}supports\(\s*["'`]modulepreload["'`]\)/;
    expect(polyfill.test(code), `modulepreload polyfill in ${src}`).toBe(false);
  }
});
