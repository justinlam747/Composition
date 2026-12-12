import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

export const layout = {
  width: 1280, height: 720, margin: 64, header: 112,
  type: { size: 30, weight: 500, ink: '#000000', paper: '#FFFFFF' },
};

export async function renderHeadings(cuts, directory) {
  const { width, margin, header, type } = layout;
  const font = readFileSync(`node_modules/@fontsource/inter/files/inter-latin-${type.weight}-normal.woff2`, 'base64');
  const browser = await chromium.launch({ channel: 'chromium' });
  try {
    const page = await browser.newPage({ viewport: { width: width + 2 * margin, height: header } });
    await page.setContent(`<!doctype html><style>
      @font-face { font-family: Inter; font-weight: ${type.weight}; src: url(data:font/woff2;base64,${font}); }
      body { margin: 0 ${margin}px; color: ${type.ink}; background: ${type.paper}; }
      h1 { margin: 0; font: ${type.weight} ${type.size}px/${header}px Inter; }
    </style><h1></h1>`);
    for (const [index, { heading }] of cuts.entries()) {
      await page.locator('h1').evaluate((element, text) => { element.textContent = text; }, heading);
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: join(directory, `${index}.png`) });
    }
  } finally {
    await browser.close();
  }
}
