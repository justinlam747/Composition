import { readFileSync } from 'node:fs';

export const layout = {
  width: 1088, height: 800, margin: 48, header: 88, scale: 1.5,
  type: { size: 24, weight: 500, ink: '#000000', paper: '#FFFFFF' },
};

function font(family, weight) {
  const file = `node_modules/@fontsource/${family}/files/${family}-latin-${weight}-normal.woff2`;
  const data = readFileSync(file, 'base64');
  return `@font-face { font-family: ${family}; font-weight: ${weight}; src: url(data:font/woff2;base64,${data}); }`;
}

export async function openLayout(browser, url, project) {
  const { width, height, margin, header, scale, type } = layout;
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale, reducedMotion: 'reduce' });
  await page.clock.install();
  // Supply the editor's own webfont locally so the recording doesn't depend on Google Fonts.
  await page.route('https://fonts.googleapis.com/**', route => route.fulfill({
    contentType: 'text/css', body: [400, 500, 600, 700, 800].map(weight => font('manrope', weight)).join(''),
  }));
  await page.route('**/api/**', route => route.fulfill({ json: {} }));
  await page.addInitScript(scene => {
    if (location.hash === '#editor') localStorage.setItem('take-one-scene-v1', JSON.stringify(scene));
  }, { ...project, tracks: [] });
  await page.route(url + 'demo', route => route.fulfill({ contentType: 'text/html', body: `<!doctype html><style>
    ${font('inter', type.weight)}
    body { margin: 0 ${margin}px; background: ${type.paper}; color: ${type.ink}; }
    h1 { margin: 0; height: ${header}px; font: ${type.weight} ${type.size}px/${header}px Inter; }
    iframe { display: block; width: 100%; height: ${height - header - margin}px; border: 0; }
  </style>
  <h1></h1><iframe name="editor" src="${url}#editor"></iframe>` }));
  await page.goto(url + 'demo');
  await page.evaluate(() => document.fonts.load(getComputedStyle(document.querySelector('h1')).font));
  const app = page.frame({ name: 'editor' });
  await app.getByRole('region', { name: 'Scene editor' }).waitFor();
  return { page, app };
}

export async function cutHeading(page, heading) {
  await page.locator('h1').evaluate((element, text) => { element.textContent = text; }, heading);
}

// Playwright screenshots omit the system cursor. Show its actual hotspot inside the editor.
export async function showPointer(app) {
  await app.evaluate(() => {
    const pointer = document.createElement('div');
    pointer.style.cssText = 'position:fixed;top:0;left:0;z-index:999;pointer-events:none';
    pointer.innerHTML = `<svg width="18" height="23" viewBox="0 0 18 23">
      <path d="M1 1 V19 L5.5 14.5 L9 22 L12 20.5 L8.5 13.5 H15 Z" stroke="white" fill="black" stroke-linejoin="round"/>
    </svg>`;
    document.body.append(pointer);
    window.addEventListener('keydown', () => { pointer.hidden = true; }, true);
    window.addEventListener('pointermove', ({ clientX, clientY }) => {
      pointer.hidden = false;
      pointer.style.transform = `translate(${clientX - 1}px, ${clientY - 1}px)`;
    }, true);
  });
}
