import { expect, test, type Page } from '@playwright/test';
import type { SceneObject } from '../../src/core/project';

async function editor(page: Page) {
  return page.evaluate(async () => {
    const path = '/src/core/store.ts'; const { studio } = await import(path); const state = studio.get();
    return { project: state.project, walkthrough: state.walkthrough, camera: state.camera, time: state.time,
      playing: state.playing, mode: state.mode, space: state.space, selectionActive: state.selectionActive,
      selectedKey: state.selectedKey, selectedClip: state.selectedClip,
      undoCount: state.undoCount, redoCount: state.redoCount, persisted: localStorage.getItem('take-one-scene-v1') };
  });
}

async function pose(page: Page) {
  return page.evaluate(async () => {
    const path = '/src/scene/walkthrough.ts'; return (await import(path)).walkthroughPose();
  });
}

async function appliedWorld(page: Page) {
  await page.goto('/#editor');
  await expect(page.getByRole('region', { name: 'Scene editor', exact: true })).toHaveAttribute('aria-busy', 'false');
  await page.getByRole('button', { name: 'Director', exact: true }).click();
  await page.getByLabel('Message director').fill('Build a reusable filming set.');
  await page.getByRole('button', { name: 'Send to director' }).click();
  await page.getByRole('button', { name: 'Generate set', exact: true }).click();
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await page.getByRole('button', { name: 'Objects', exact: true }).click();
  await page.getByLabel('Objects section', { exact: true }).selectOption('environment');
  await expect(page.getByRole('button', { name: 'Walk environment', exact: true })).toBeVisible();
  await page.evaluate(async () => {
    const path = '/src/core/store.ts'; const { studio } = await import(path);
    // The fixture wall is at world -Z. Face the actor toward it before taking the baseline.
    const project = studio.get().project;
    studio.import(JSON.stringify({ ...project, objects: project.objects.map((object: SceneObject) => object.kind === 'humanoid' ? { ...object, rotation: [0, 180, 0] } : object) }));
    studio.patch({ camera: 'shot' }); studio.persistNow();
  });
}

const distance = (a: number[], b: number[]) => Math.hypot(...a.map((value, axis) => value - b[axis]));

test('walks the rendered Gaussian world with horizontal controls and leaves the scene and film camera unchanged', async ({ page }) => {
  test.setTimeout(120000);
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  await appliedWorld(page);
  const baseline = await editor(page);
  expect(baseline.project.environment).toBeDefined(); expect(baseline.project.camera).toBeDefined();
  await page.getByRole('button', { name: 'Walk environment', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Exit walkthrough', exact: true })).toBeVisible();
  await expect(page.getByText(/^WASD \/ arrows/)).toBeVisible();
  await expect.poll(async () => (await editor(page)).walkthrough).toBe(true);
  const initial = (await pose(page))!;
  expect(initial).toBeDefined();
  const canvas = page.locator('canvas[aria-label="Interactive 3D character viewport"]');
  // A screenshot exercises the displayed Spark render, rather than a separate capture camera.
  await expect.poll(async () => {
    const screenshot = await canvas.screenshot();
    return page.evaluate(async source => {
      const image = new Image(); image.src = source; await image.decode();
      const sample = document.createElement('canvas'); sample.width = image.width; sample.height = image.height;
      const context = sample.getContext('2d')!; context.drawImage(image, 0, 0);
      const pixels = context.getImageData(image.width * .35, image.height * .1, Math.floor(image.width * .3), Math.floor(image.height * .3)).data;
      let blue = 0; for (let i = 0; i < pixels.length; i += 4) if (pixels[i + 2] > pixels[i] + 30 && pixels[i + 2] > pixels[i + 1] + 20) blue++;
      return blue / (pixels.length / 4);
    }, `data:image/png;base64,${screenshot.toString('base64')}`);
  }, { timeout: 30000 }).toBeGreaterThan(.15);

  await page.keyboard.down('w');
  await expect.poll(async () => distance((await pose(page))!.position, initial.position)).toBeGreaterThan(.2);
  await page.keyboard.up('w');
  const forward = (await pose(page))!;
  expect(forward.position[1]).toBe(initial.position[1]);
  const box = (await canvas.boundingBox())!;
  await page.mouse.move(box.x + box.width * .45, box.y + box.height * .45);
  await page.mouse.down(); await page.mouse.move(box.x + box.width * .45 + 80, box.y + box.height * .45 + 100, { steps: 8 }); await page.mouse.up();
  await expect.poll(async () => Math.abs((await pose(page))!.pitch - forward.pitch)).toBeGreaterThan(.05);
  const looking = (await pose(page))!;
  await page.keyboard.down('ArrowUp'); await page.keyboard.down('ArrowRight');
  await expect.poll(async () => distance((await pose(page))!.position, looking.position)).toBeGreaterThan(.2);
  await page.keyboard.up('ArrowUp'); await page.keyboard.up('ArrowRight');
  expect((await pose(page))!.position[1]).toBe(initial.position[1]);
  for (const shortcut of ['k', 'r', 's', 'Delete', 'Space', 'Control+z', 'Control+s']) await page.keyboard.press(shortcut);
  const walking = await editor(page);
  expect({ ...walking, walkthrough: false }).toEqual(baseline);
  await page.screenshot({ path: 'test-results/walkthrough-world.png', fullPage: true });
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Exit walkthrough', exact: true })).toHaveCount(0);
  expect(await pose(page)).toBeUndefined();
  expect(await editor(page)).toEqual(baseline);
  await page.getByRole('button', { name: 'Objects', exact: true }).click();
  await page.getByLabel('Objects section', { exact: true }).selectOption('environment');
  await page.getByRole('button', { name: 'Walk environment', exact: true }).click();
  expect((await pose(page))!.position).toEqual(initial.position);
  await page.keyboard.down('w');
  await expect.poll(async () => distance((await pose(page))!.position, initial.position)).toBeGreaterThan(.1);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await page.keyboard.up('w');
  await expect.poll(async () => (await editor(page)).walkthrough).toBe(false);
  expect(await pose(page)).toBeUndefined(); expect(await editor(page)).toEqual(baseline);
  await page.getByRole('button', { name: 'Objects', exact: true }).click();
  await page.getByLabel('Objects section', { exact: true }).selectOption('environment');
  await page.getByRole('button', { name: 'Walk environment', exact: true }).click();
  await page.getByRole('button', { name: 'Exit walkthrough', exact: true }).click();
  expect(await editor(page)).toEqual(baseline);
  await page.getByRole('button', { name: 'Objects', exact: true }).click();
  await page.getByLabel('Objects section', { exact: true }).selectOption('environment');
  await page.getByRole('button', { name: 'Walk environment', exact: true }).click();
  // Output normally auto-captures a guide. Disable that unrelated work for the suspension check.
  await page.route('**/api/capabilities', async route => {
    const response = await route.fetch(); const capabilities = await response.json();
    await route.fulfill({ response, json: { ...capabilities, videoExport: false } });
  });
  await page.evaluate(() => { location.hash = 'output'; });
  await expect.poll(async () => (await editor(page)).walkthrough).toBe(false);
  expect(await pose(page)).toBeUndefined(); expect(await editor(page)).toEqual(baseline);
  await page.getByRole('button', { name: 'Back to editor', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Scene editor', exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
