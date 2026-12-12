import { test, expect } from '@playwright/test';
import { panoramaPng } from '../fixtures/skybox';

const png = panoramaPng(64, 64);
test('keeps composer text when Enter is pressed during a reference upload', async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/assets?role=reference', async route => { await gate; await route.continue(); });
  await page.goto('/#editor');
  await expect(page.getByRole('region', { name: 'Scene editor', exact: true })).toHaveAttribute('aria-busy', 'false');
  await page.getByRole('button', { name: 'Director', exact: true }).click();
  await page.getByLabel('Message director').fill('Follow the reference image');
  await page.getByLabel('Director reference images').setInputFiles({ name: 'chair.png', mimeType: 'image/png', buffer: png });
  await expect(page.getByText('Uploading references…')).toBeVisible();
  await page.getByLabel('Message director').press('Enter');
  await expect(page.getByLabel('Message director')).toHaveValue('Follow the reference image');
  release(); await expect(page.getByRole('button', { name: 'Remove reference chair.png' })).toBeVisible();
});
test('uses an attached image for a requested prop in Director', async ({ page }) => {
  await page.goto('/#editor');
  await expect(page.getByRole('region', { name: 'Scene editor', exact: true })).toHaveAttribute('aria-busy', 'false');
  await page.getByRole('button', { name: 'Director', exact: true }).click();
  await page.getByLabel('Director reference images').setInputFiles({ name: 'chair.png', mimeType: 'image/png', buffer: png });
  await expect(page.getByRole('button', { name: 'Remove reference chair.png' })).toBeVisible();
  const send = page.getByRole('button', { name: 'Send to director' });
  await expect(send).toBeDisabled();
  await page.getByLabel('Message director').fill('Generate a chair from the reference image');
  await send.click();
  await page.getByText('Chair · Image to mesh', { exact: true }).click();
  const source = await page.locator('.director-references img').getAttribute('src');
  await expect(page.getByAltText('Chair generation reference')).toHaveAttribute('src', source!);
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(page.getByText('Changes applied', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Clear director chat' }).click();
  await expect(page.getByRole('button', { name: 'Remove reference chair.png' })).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
