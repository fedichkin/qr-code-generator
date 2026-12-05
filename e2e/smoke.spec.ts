import { expect, test } from '@playwright/test';

test('page opens and shows the heading', async ({ page }) => {
  await page.goto('./');

  await expect(page).toHaveTitle('QR Code Generator');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1, name: 'QR Code Generator' })).toBeVisible();
});
